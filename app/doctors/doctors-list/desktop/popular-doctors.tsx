import Link from "next/link";
import { BiClinic, BiTimeFive, BiRupee } from "react-icons/bi";
import { MdVerified } from "react-icons/md";
import { TDoctor } from "@/lib/types/doctor";
import { doctorProfilePic } from "@/lib/image";
import { doctorDetailPageUrl, withSearchCategory } from "@/lib/helper/link";
import { formatDateLabel, getSessionSlots } from "./doctor-card";
import VerifiedRating from "@/app/components/common/verified-rating";

//how many doctors the row carries, one per column
export const POPULAR_DOCTOR_COUNT = 4;

/**
 * The first few doctors of the listing as a row of cards above the filters, so the best ranked ones
 * are seen before the visitor starts narrowing the list. The list below still holds every doctor,
 * these included, so a filter or search never hides one of them for lack of a duplicate.
 *
 * A server component with fixed size boxes, so it is final in the html and moves nothing on load.
 * The ld+json for each doctor is left to the list card, one copy per doctor is enough.
 */
const PopularDoctors = ({ doctors, heading, searchCatId }: { doctors: TDoctor[], heading: string, searchCatId?: string | number }) => {
    if (doctors.length === 0) return null;
    return (
        <section className="mb-5">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-1 h-6 bg-primary rounded-full"></div>
                <h2 className="text-lg font-bold text-gray-800">{heading}</h2>
            </div>
            <div className="grid grid-cols-4 gap-4">
                {doctors.map((doctor) => {
                    const detailUrl = withSearchCategory(doctorDetailPageUrl({
                        doctor_id: doctor.doctor_id,
                        clinic_id: doctor.clinic_id,
                        service_loc_id: doctor.service_location_id,
                        seo_url: doctor.doctor_seo_url,
                        city: doctor.city,
                        state: doctor.state,
                        market_name: doctor.market_name,
                        type: doctor.business_type
                    }), searchCatId);
                    const nextSlot = doctor.matched_consult_date ? getSessionSlots(doctor.matched_consult_date)[0] : undefined;
                    return (
                        <div key={doctor.service_location_id} className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col hover:shadow-lg hover:border-primary/40 transition-all min-w-0">
                            <Link href={detailUrl} title={doctor.doctor_name} className="flex gap-3 group">
                                <img
                                    src={doctorProfilePic(doctor.doctor_profile_pic)}
                                    alt={`Profile picture of ${doctor.doctor_name}`}
                                    width={64}
                                    height={64}
                                    className="w-16 h-16 rounded-lg object-cover border border-gray-100 shrink-0"
                                />
                                <div className="min-w-0">
                                    <p className="flex items-center gap-1 font-bold text-gray-900 fs-15 group-hover:text-primary transition-colors">
                                        <span className="one-line">{doctor.doctor_name}</span>
                                        <MdVerified className="text-blue-500 shrink-0" />
                                    </p>
                                    {doctor.qualification_disp && <p className="one-line fs-12 text-gray-600">{doctor.qualification_disp}</p>}
                                    <VerifiedRating ldjson={doctor.ldjson} className="mt-0.5" />
                                    {doctor.experience > 0 && (
                                        <p className="fs-12 font-semibold text-red-700">{doctor.experience}+ Yrs Exp</p>
                                    )}
                                </div>
                            </Link>

                            {doctor.clinic && (
                                <p className="mt-3 flex items-center gap-1.5 fs-13 text-gray-700 font-semibold min-w-0">
                                    <BiClinic className="text-primary shrink-0" />
                                    <span className="truncate">{doctor.clinic}</span>
                                </p>
                            )}

                            {/* one line each for when and how much, so all four cards line up */}
                            <div className="mt-1 flex items-center justify-between gap-2 fs-12 text-gray-600 min-h-[20px]">
                                {doctor.matched_consult_date ? (
                                    <span className="flex items-center gap-1 min-w-0">
                                        <BiTimeFive className="text-green-700 shrink-0" />
                                        <span className="font-bold text-green-700 shrink-0">{formatDateLabel(doctor.matched_consult_date.date)}</span>
                                        {nextSlot && <span className="truncate">{nextSlot}</span>}
                                    </span>
                                ) : doctor.availability ? (
                                    <span className="flex items-center gap-1 min-w-0">
                                        <BiTimeFive className="text-primary shrink-0" />
                                        <span className="truncate color-secondary font-semibold">{doctor.availability}</span>
                                    </span>
                                ) : <span />}
                                {doctor.service_charge > 0 && (
                                    <span className="flex items-center text-gray-700 shrink-0">
                                        <BiRupee className="shrink-0" />
                                        <span className="font-bold">{doctor.service_charge}</span>
                                    </span>
                                )}
                            </div>

                            <Link href={detailUrl} title={`Book an appointment with ${doctor.doctor_name}`} className="mt-auto pt-3 block">
                                <span className="block w-full text-center bg-primary text-white font-semibold fs-14 rounded-lg py-2 hover:opacity-90 transition-opacity">
                                    Book Appointment
                                </span>
                            </Link>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default PopularDoctors;
