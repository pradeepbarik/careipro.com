import Link from "next/link";
import { TDoctor } from "@/lib/types/doctor";
import { doctorDetailPageUrl, withSearchCategory } from "@/lib/helper/link";
import { capitalizeFirstLetter, capitalizeEachWordFirstLetter } from "@/lib/helper/format-text";

//how many doctors the table compares, the top of the listing
export const COMPARE_DOCTOR_COUNT = 7;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
//the order days are listed in, a week read from Monday
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/* the days a doctor sits, from the best source the row has:
   1. the schedule the clinic wrote out ("Mon to Sat", "Every Sunday"), its labels are already days
   2. the doctor's upcoming consult dates, reduced to their weekdays
   3. the free text availability
   anything else is left as a dash rather than guessed */
const visitingDays = (doctor: TDoctor): string => {
    const labels = (doctor.display_consulting_timing || [])
        .map((t) => (t.label || "").trim())
        .filter(Boolean);
    if (labels.length > 0) return labels.join(", ");

    const days = new Set<number>();
    (doctor.consult_dates || []).forEach((cd) => {
        const [y, m, d] = (cd.date || "").split("-").map(Number);
        if (y && m && d) days.add(new Date(y, m - 1, d).getDay());
    });
    if (days.size === 7) return "All days";
    if (days.size > 0) return WEEK_ORDER.filter((d) => days.has(d)).map((d) => WEEKDAYS[d]).join(", ");

    return (doctor.availability || "").trim() || "—";
};

/* the doctor column stays put while the rest of the row scrolls under it, which only happens on a
   phone, the table fits a desktop width. it needs its own background or the scrolling cells show
   through, and the shadow on its right edge is what tells the visitor the rest slides. the width
   is capped so the frozen column leaves most of a phone screen for the others */
const STICKY_COL = "sticky left-0 z-10 w-[150px] min-w-[150px] max-w-[150px] md:w-auto md:max-w-none shadow-[4px_0_6px_-4px_rgba(0,0,0,0.15)]";

const area = (doctor: TDoctor): string => {
    const parts: string[] = [];
    [doctor.locality, doctor.market_name].forEach((p) => {
        const v = (p || "").trim();
        //each word, the rows spell the same market "bhadrak town" and "Bhadrak Town"
        if (v && !parts.some((x) => x.toLowerCase() === v.toLowerCase())) parts.push(capitalizeEachWordFirstLetter(v.toLowerCase()));
    });
    return parts.join(", ") || "—";
};

const fee = (doctor: TDoctor): string => {
    const n = Number(doctor.service_charge);
    return n > 0 ? `₹${Number.isInteger(n) ? n : n.toFixed(2)}` : "—";
};

/**
 * The top doctors of a listing side by side, as a real <table> in the server html. A plain table of
 * the facts people compare (who, qualification, experience, fee, days, area) is the shape Google
 * lifts into a table featured snippet, and it answers "which one should I see" without opening
 * seven profiles.
 *
 * Every value comes from the same doctor rows the cards show, so the table never says anything
 * the page does not.
 */
const DoctorsCompareTable = ({ doctors, specialistName, city, searchCatId, className = "" }: {
    doctors: TDoctor[],
    specialistName: string,
    city: string,
    searchCatId?: string | number,
    className?: string,
}) => {
    const rows = doctors.slice(0, COMPARE_DOCTOR_COUNT);
    //one doctor is not a comparison
    if (rows.length < 2) return null;
    const heading = `Compare top ${rows.length} ${specialistName} doctors in ${capitalizeFirstLetter(city)}`;
    return (
        <section className={className} aria-labelledby="compare-doctors-heading">
            <h2 id="compare-doctors-heading" className="font-bold text-lg text-gray-800 mb-3">{heading}</h2>
            {/* scrolls sideways on a phone instead of squeezing six columns into its width */}
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                <table className="w-full min-w-[720px] text-left fs-13">
                    <caption className="sr-only">{heading}: qualification, experience, consultation fee, visiting days and area</caption>
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th scope="col" className={`${STICKY_COL} bg-gray-50 px-3 py-2.5 font-semibold`}>Doctor</th>
                            <th scope="col" className="px-3 py-2.5 font-semibold">Qualification</th>
                            <th scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">Experience</th>
                            <th scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">Fee</th>
                            <th scope="col" className="px-3 py-2.5 font-semibold">Visiting days</th>
                            <th scope="col" className="px-3 py-2.5 font-semibold">Area</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                        {rows.map((doctor) => {
                            const url = withSearchCategory(doctorDetailPageUrl({
                                doctor_id: doctor.doctor_id,
                                clinic_id: doctor.clinic_id,
                                service_loc_id: doctor.service_location_id,
                                seo_url: doctor.doctor_seo_url,
                                city: doctor.city,
                                state: doctor.state,
                                market_name: doctor.market_name,
                                type: doctor.business_type
                            }), searchCatId);
                            return (
                                <tr key={doctor.service_location_id} className="align-top">
                                    <th scope="row" className={`${STICKY_COL} bg-white px-3 py-2.5 font-semibold text-gray-900`}>
                                        <Link href={url} className="hover:text-primary">{doctor.doctor_name}</Link>
                                        {doctor.clinic && <span className="block fs-12 font-normal text-gray-500">{doctor.clinic}</span>}
                                    </th>
                                    <td className="px-3 py-2.5 max-w-[220px]">{(doctor.qualification_disp || "").trim() || "—"}</td>
                                    <td className="px-3 py-2.5 whitespace-nowrap">{doctor.experience > 0 ? `${doctor.experience}+ years` : "—"}</td>
                                    <td className="px-3 py-2.5 whitespace-nowrap font-semibold">{fee(doctor)}</td>
                                    <td className="px-3 py-2.5">{visitingDays(doctor)}</td>
                                    <td className="px-3 py-2.5">{area(doctor)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default DoctorsCompareTable;
