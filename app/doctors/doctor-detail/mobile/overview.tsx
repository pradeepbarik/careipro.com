import { SectionHeading, SectionSubHeading } from "@/app/components/mobile/ui"
import TrackedLink from "@/app/components/client-components/tracked-link";
import { TDoctorDetail, TDoctorvailableData } from '@/lib/types/doctor';
import { BiChevronRight, BiSolidStar, BiTimeFive, BiUser, BiEdit, BiErrorCircle } from "react-icons/bi";
import moment, { get_current_datetime, daysSince } from "@/lib/helper/date-time";
import { doctorSpecialityIcon, getMarketingBanner, mediaUrl } from "@/lib/image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { support_no } from "@/constants/site-config";
import { hirePersonalAssistantPageUrl, doctorCategoryLinks } from "@/lib/helper/link";
import TrackedNavLink from "@/app/components/client-components/tracked-nav-link";
import SendEnquiry from "@/app/hospitals-and-clinics/clinic-detail/mobile/send-enquiry";
import { capitalizeEachWordFirstLetter } from "@/lib/helper/format-text";
const WeeklyConsultingTiming = dynamic(() => import("@/app/components/mobile/doctors/doctor-detail/weekly-consulting-timing"));
const NextConsultTime = dynamic(() => import('@/app/components/mobile/doctors/doctor-detail/next-consult-time'));
const SimilarBusieness = dynamic(() => import("./similar-doctors"));
const PrimeMembershipCard = dynamic(() => import('@/app/components/mobile/prime-membership'));
const PatientAssistantBanner = dynamic(() => import('@/app/components/mobile/doctors/doctor-detail/patient-assistant-banner'));
type TTimings = TDoctorDetail['settings']['display_consulting_timing'];
/* how old a profile may be before the page stops quoting its exact age and cautions the visitor
   to confirm with the clinic instead. The label is built from this, so the two cannot drift. */
const PROFILE_STALE_AFTER_DAYS = 15;

/**
 * One block of timings, a day or a session on the left and the hours on the right. Both the
 * consulting and the booking block are the same shape, so they share this rather than being written
 * out twice. The api sends free text labels, "Mon to Sat" as much as "Morning", so nothing here
 * tries to work out which row is today.
 */
const TimingCard = ({ title, timings, accent }: { title: string, timings: TTimings, accent: 'teal' | 'amber' }) => {
    if (!timings) return null;
    const accentClass = accent === 'teal' ? 'bg-primary/10 text-primary' : 'bg-amber-50 text-amber-600';
    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100">
                <span className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 bg-teal-50 ${accentClass}`}>
                    <BiTimeFive />
                </span>
                <h2 className="font-semibold text-gray-800 fs-15">{title}</h2>
            </div>
            {Array.isArray(timings) ? (
                <div className="divide-y divide-gray-100">
                    {timings.map((dt, idx) => (
                        <div key={idx} className="flex items-start gap-3 px-3 py-2">
                            <span className="font-semibold text-gray-700 fs-14 shrink-0">{dt.label}</span>
                            <span className="ml-auto flex flex-col items-end gap-1">
                                {dt.value.map((time, ti) => (
                                    <span key={ti} className="fs-14 text-gray-700 px-2 py-0.5 whitespace-nowrap">
                                        {time}
                                    </span>
                                ))}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="px-3 py-2 fs-14 text-gray-700">{timings}</p>
            )}
        </div>
    );
};

const OverView = ({ data, availableData, hideFeedbackActions = false }: { data: TDoctorDetail, availableData: TDoctorvailableData, hideFeedbackActions?: boolean }) => {
    let showNextConsultDate = (data.doctor_availability && data.doctor_availability.date && moment(get_current_datetime()).diff(moment(data.doctor_availability.date), 'days') < 0) ? true : false;
    let pageUrl = data.seo_dt.seo_url;
    /* past the cutoff the exact age stops being the useful part and starts reading as a warning, so
       every older profile collapses to the same "15+ days back" and carries the note instead */
    const profileUpdatedDays = daysSince(data.profile_last_update_time);
    const profileIsStale = profileUpdatedDays !== null && profileUpdatedDays > PROFILE_STALE_AFTER_DAYS;
    const profileUpdatedAgo = profileIsStale ? `${PROFILE_STALE_AFTER_DAYS}+ days back`
        : profileUpdatedDays === null || profileUpdatedDays <= 0 ? 'today'
            : profileUpdatedDays === 1 ? '1 day back'
                : `${profileUpdatedDays} days back`;
    return (
        <>
            {(data.settings.display_consulting_timing || data.settings.display_booking_timing) ? <>
                {/* each card takes the full width of whatever column it is dropped into */}
                <div className="px-2 mt-1 flex flex-col gap-2">
                    <TimingCard title="Consulting Timings" accent="teal" timings={data.settings.display_consulting_timing} />
                    <TimingCard title="Booking Timings" accent="amber" timings={data.settings.display_booking_timing} />
                </div>
            </> :
                <>
                    <SectionSubHeading heading='Consulting Timing' />
                    <div className='bg-white px-2 py-2 mb-2 shadow-sm'>
                        {(data.doctor_availability && showNextConsultDate) ? <>
                            <div className="shadow px-2 py-2 border flex items-center rounded-md gap-2 font-semibold bg-orange-200">
                                Next Consult Date : {moment(data.doctor_availability.date).format("DD MMM")}
                                <span className="flex flex-col ml-auto">
                                    <span>{data.doctor_availability.first_session_start_time} - {data.doctor_availability.first_session_end_time}</span>
                                    {data.doctor_availability.second_session_start_time && <>
                                        <span>{data.doctor_availability.second_session_start_time} - {data.doctor_availability.second_session_start_time}</span>
                                    </>}
                                </span>
                            </div>
                        </> : <></>}
                        {data.availability === "per_week" ? <WeeklyConsultingTiming data={{
                            sunday: data.sunday,
                            sunday_1st_session_start: data.sunday_1st_session_start,
                            sunday_1st_session_end: data.sunday_1st_session_end,
                            sunday_2nd_session_start: data.sunday_2nd_session_start,
                            sunday_2nd_session_end: data.sunday_2nd_session_end,
                            monday: data.monday,
                            monday_1st_session_start: data.monday_1st_session_start,
                            monday_1st_session_end: data.monday_1st_session_end,
                            monday_2nd_session_start: data.monday_2nd_session_start,
                            monday_2nd_session_end: data.monday_2nd_session_end,
                            tuesday: data.tuesday,
                            tuesday_1st_session_start: data.tuesday_1st_session_start,
                            tuesday_1st_session_end: data.tuesday_1st_session_end,
                            tuesday_2nd_session_start: data.tuesday_2nd_session_start,
                            tuesday_2nd_session_end: data.tuesday_2nd_session_end,
                            wednesday: data.wednesday,
                            wednesday_1st_session_start: data.wednesday_1st_session_start,
                            wednesday_1st_session_end: data.wednesday_1st_session_end,
                            wednesday_2nd_session_start: data.wednesday_2nd_session_start,
                            wednesday_2nd_session_end: data.wednesday_2nd_session_end,
                            thursday: data.thursday,
                            thursday_1st_session_start: data.thursday_1st_session_start,
                            thursday_1st_session_end: data.thursday_1st_session_end,
                            thursday_2nd_session_start: data.thursday_2nd_session_start,
                            thursday_2nd_session_end: data.thursday_2nd_session_end,
                            friday: data.friday,
                            friday_1st_session_start: data.friday_1st_session_start,
                            friday_1st_session_end: data.friday_1st_session_end,
                            friday_2nd_session_start: data.friday_2nd_session_start,
                            friday_2nd_session_end: data.friday_2nd_session_end,
                            saturday: data.saturday,
                            saturday_1st_session_start: data.saturday_1st_session_start,
                            saturday_1st_session_end: data.saturday_1st_session_end,
                            saturday_2nd_session_start: data.saturday_2nd_session_start,
                            saturday_2nd_session_end: data.saturday_2nd_session_end,
                        }} /> :
                            <NextConsultTime data={availableData} />
                        }
                    </div>
                </>
            }
            {data.attributes?.booking_process && data.attributes.booking_process.values.length > 0 ? <>
                <SectionHeading heading={data.attributes.booking_process.name || 'Appointment Booking Process'} />
                <div className="bg-white rounded-md border mx-2 mt-1 px-3 py-3">
                    {data.attributes.booking_process.values.map((step, idx) =>
                        <div key={idx} className="flex gap-3">
                            {(data?.attributes?.booking_process || []).values.length > 1 ?
                                <div className="flex flex-col items-center">
                                    <span className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
                                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                                    </span>
                                    {idx !== data.attributes!.booking_process.values.length - 1 &&
                                        <span className="w-px grow bg-gray-300 my-1"></span>
                                    }
                                </div>:<></>
                            }
                            <div className={idx !== data.attributes!.booking_process.values.length - 1 ? "pb-4" : ""}>
                                <p className="text-sm text-gray-700 leading-relaxed">{step}</p>
                            </div>
                        </div>
                    )}
                </div>
            </> : <></>}
            {data.attributes?.patient_assistant ? <>
                <Link
                    href={hirePersonalAssistantPageUrl(data.clinic_state || "", data.clinic_city || "")}
                    className="mx-2 mt-2 mb-3 rounded-xl p-4 flex items-center gap-3 shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0891b2 100%)' }}
                >
                    <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                        <BiUser className="text-white text-2xl" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-white font-bold fs-15">Hire a Personal Assistant</div>
                        <div className="text-white/85 fs-12 leading-tight mt-0.5">Book appointments, get information & order medicine for you</div>
                    </div>
                    <BiChevronRight className="text-white text-xl shrink-0" />
                </Link>
            </> : data.attributes?.patient_assistant_banner ? <>
                <PatientAssistantBanner
                    doctor_id={data.doctor_id}
                    clinic_id={data.clinic_id}
                    servicelocation_id={data.id}
                    doctor_name={data.doctor_name}
                    clinic_name={data.clinic_name}
                    city={data.clinic_city || ""}
                    state={data.clinic_state || ""}
                />
            </>:<></>}
            {data.treated_health_conditions?.length == 0 && data.allSpecializations && data.allSpecializations["DISEASE"] && <>
                <SectionHeading heading='Expertise in treatment of' />
                <div className="px-2 py-2 grid grid-cols-2 gap-2 bg-white">
                    {(() => {
                        //each disease links to that disease's doctor list for the clinic's city
                        const diseaseHrefs = new Map(doctorCategoryLinks(data.allSpecializations, ["DISEASE"], data.clinic_state || "", data.clinic_city || "").map((l) => [l.cat_id, l.href]));
                        return data.allSpecializations["DISEASE"].map((cat) => {
                            const href = diseaseHrefs.get(Number(cat.cat_id));
                            const chip = <>
                                <img src={doctorSpecialityIcon(cat.icon) || "/icon/disease-defult-icon.png"} className="w-10 h-10" />
                                <span>{cat.name}</span>
                            </>;
                            return href ?
                                <TrackedNavLink key={cat.seo_id || cat.cat_id} href={href} ev_nm="category_link_click" section_name="expertise_in" value={String(cat.cat_id)} className="flex items-center gap-2">
                                    {chip}
                                </TrackedNavLink> :
                                <div key={cat.seo_id || cat.cat_id} className="flex items-center gap-2">
                                    {chip}
                                </div>;
                        });
                    })()}
                </div>
            </>}
            {/* media section*/}
        {data.media && data.media.length > 0 ? (
            <>
            <SectionHeading heading='Treatment photos'>
                <Link href={`${pageUrl}/treatment-photos#doctor-detail-tabs`} className="ml-auto fs-14 color-primary font-semibold underline">View All</Link>
            </SectionHeading>
            <div className="flex gap-2 overflow-auto hide-scroll-bar px-2">
                {data.media.slice(0, 10).map((media, index) =>
                <Link href={`${pageUrl}/treatment-photos?pos=${index}#doctor-detail-tabs`} key={`media-${index}`} className="h-32 w-1/3 border rounded-md overflow-hidden shrink-0">
                    {media.media_type === "video" ? (
                        <video src={mediaUrl(media.media_url || '')} className="w-full h-full object-cover" />
                    ) : (
                        <img src={mediaUrl(media.media_url || '')} alt={media.media_description || 'Doctor treatment media'} className="w-full h-full object-cover" />
                    )}
                </Link>)}
            </div>
            </>
        ):null}
            {/* {data.settings.raw_information &&
                <div dangerouslySetInnerHTML={{ __html: data.settings.raw_information }} className="px-2 py-2 bg-white shadow-sm mb-2" ></div>
            } */}
            {data.treated_health_conditions && data.treated_health_conditions.length > 0 ? <>
                <SectionHeading heading='Treated Top Health Conditions' />
                <div className="px-2 py-2 grid grid-cols-2 gap-2 bg-white">
                    {data.treated_health_conditions.map((condition, idx) =>
                        <div key={idx} className="flex flex-col gap-1">
                            <span className="dot">{condition.condition}</span>
                        </div>
                    )}
                </div>
            </> : <></>}
            {data.treatments_available && data.treatments_available.length > 0 ? <>
                <SectionHeading heading='Available Treatments' />
                <div className="px-2 py-2 grid grid-cols-2 gap-2 bg-white">
                    {data.treatments_available.map((treatment, idx) =>
                        <div key={idx} className="flex flex-col gap-1">
                            <span className="dot">{treatment}</span>
                        </div>
                    )}
                </div>
            </> : <></>}
            {data.description ?
                <>
                    <SectionHeading heading={`About ${data.doctor_name}`} />
                    <div dangerouslySetInnerHTML={{ __html: data.description }} className="px-2 py-2 bg-white shadow-sm mb-2" ></div>
                </> : <></>
            }
            {/* sits with the two buttons below it: how current the profile is, and the way to tell us
                it is not, belong to the same thought */}
            {data.profile_last_update_time &&
                <div className="px-2 py-2 bg-white shadow-sm mb-2 fs-13">
                    <div className="flex items-center gap-1.5 text-muted">
                        <BiTimeFive className="text-base color-primary shrink-0" />
                        Profile updated on {moment(data.profile_last_update_time).format("D MMM YYYY")} ({capitalizeEachWordFirstLetter(profileUpdatedAgo)})
                    </div>
                    {profileIsStale &&
                        <div className="flex items-start gap-1.5 fs-12 text-amber-700 mt-1.5">
                            <BiErrorCircle className="text-sm shrink-0 mt-0.5" />
                            <span>Consulting timings may have changed since then. Please confirm with the clinic or our support team before you visit.</span>
                        </div>
                    }
                </div>
            }
            {!hideFeedbackActions && <div className="flex gap-2 px-2 mb-2">
                <SendEnquiry
                    businessType={data.business_type}
                    state={data.clinic_state || ""}
                    city={data.clinic_city}
                    clini_id={data.clinic_id}
                    doctor_id={data.doctor_id}
                    variant="button"
                    section="suggest_edit"
                    label="Suggest to update"
                    heading="Suggest to update"
                    placeholder={`Tell us what's incorrect or missing in ${data.doctor_name}'s profile...`}
                    className="flex-1 flex items-center justify-center gap-1.5 fs-13 font-semibold text-cyan-600 border border-gray-200 rounded-lg py-2 bg-white"
                >
                    <BiEdit className="text-base color-primary" />
                </SendEnquiry>
                <SendEnquiry
                    businessType={data.business_type}
                    state={data.clinic_state || ""}
                    city={data.clinic_city}
                    clini_id={data.clinic_id}
                    doctor_id={data.doctor_id}
                    variant="button"
                    section="report_issue"
                    label="Report an issue"
                    heading="Report an issue"
                    placeholder="Tell us what went wrong on this page..."
                    className="flex-1 flex items-center justify-center gap-1.5 fs-13 font-semibold text-red-600 border border-gray-200 rounded-lg py-2 bg-white"
                >
                    <BiErrorCircle className="text-base text-red-600" />
                </SendEnquiry>
            </div>}
            {/* {data.active && data.active == 1 ?
                <TrackedLink target="_blank" ev_nm="whatsapp_click" section_name="medicine_delivery" href={`https://wa.me/${support_no}?text=Hi, i need some medicines to be home delivered from ${data.doctor_name}'s clinic`}>
                    <img src={getMarketingBanner("medicine-delivery.png")} alt="Medicine home deliver from local pharmacy" />
                </TrackedLink> : <></>} */}
            {(data.settings.show_patients_feedback) && data.topReviews && data.topReviews?.length > 0 ? <>
                <SectionHeading heading='Rating & Reviews' />
                <div className="flex gap-3 border rounded-md mx-2">
                    <div className="bg-primary color-white shadow-md rounded-tl-md rounded-bl-md p-2 text-center">
                        <span className="text-3xl">{data.rating}</span><br />
                        <span>Avg. Rating</span>
                    </div>
                    <div>
                        <p className="font-semibold mt-2">{data.rating_count} Ratings & {data.review_count} Reviews</p>
                        <p className="">Rating is based on {data.rating_count} patients feedback</p>
                    </div>
                </div>
                <div className="px-2 py-2 grid grid-cols-1 gap-2 bg-white mt-1">
                    {data.topReviews.map((review, idx) =>
                        <div key={idx} className="bg-white border rounded-lg px-3 py-3">
                            <div className="flex items-center gap-2">
                                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                    <BiUser className="text-gray-500" style={{ fontSize: '1.2rem' }} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-semibold fs-15">{review.patient_name || review.user_name || 'Anonymous'}</span>
                                    {review.review_date && <span className="text-gray-500 text-xs">{new Date(review.review_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                                </div>
                                <div className="ml-auto flex items-center gap-1 bg-green-50 border border-green-200 rounded-md px-2 py-0.5">
                                    <BiSolidStar className="text-green-600" style={{ fontSize: '0.8rem' }} />
                                    <span className="font-semibold text-green-700 text-sm">{review.rating}</span>
                                </div>
                            </div>
                            {review.experience && (
                                <p className="mt-2 text-gray-700 fs-14 leading-relaxed">{review.experience}</p>
                            )}
                            {review.review_tags && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                    {review.review_tags.map((tag, index) => (
                                        <span key={index} className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-md">{tag.tag}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    <div>
                        <Link href={`${data.seo_dt.seo_url}/patient-reviews`} className="button" data-variant="outlined">View More </Link>
                    </div>
                </div>
            </> : <></>}
            {(data.similar_doctors || []).length > 0 && data.active == 1 ? <SimilarBusieness heading={`Similar Doctors in ${data.clinic_city}`} similar_doctors={data.similar_doctors || []} /> : null}
            {data.active && data.active == 1 && data.faqs && data.faqs.mainEntity && data.faqs.mainEntity.length > 0 ? <>
                <div className="px-3 mt-6 mb-4">
                    <h2 className='font-bold text-lg text-gray-800 mb-4 flex items-center gap-2'>
                        Frequently Asked Questions
                    </h2>
                    <div className="space-y-1">
                        {data.faqs.mainEntity.map((faq, index) => (
                            <details
                                key={index}
                                className="group bg-white rounded-sm border border-gray-100 shadow-sm overflow-hidden"
                            >
                                <summary className="flex items-center justify-between cursor-pointer p-2 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start gap-3 pr-2">
                                        <span className="flex-shrink-0 w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-bold">
                                            {index + 1}
                                        </span>
                                        <span className="font-medium text-gray-800 text-sm leading-relaxed">
                                            {faq.name}
                                        </span>
                                    </div>
                                </summary>
                                <div className="px-4 pt-0">
                                    <div className="pl-4 py-2 border-l-2 border-primary/20">
                                        <p className="text-gray-600 text-sm leading-relaxed">
                                            {faq.acceptedAnswer.text}
                                        </p>
                                    </div>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </> : <></>}
            {data.settings.book_by ==="manually" || data.settings.book_by ==="call" ? <>
            <PrimeMembershipCard city={data.clinic_city} clinic_id={data.clinic_id} doctor_id={data.doctor_id}/>
            </> : <></>}
        </>
    )
}
export default OverView