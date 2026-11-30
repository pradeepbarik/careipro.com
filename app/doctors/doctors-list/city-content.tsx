import Link from "next/link";
import { BiChevronRight } from "react-icons/bi";
import { TCategoryCityContent } from "@/lib/hooks/useDoctors";
import { capitalizeFirstLetter } from "@/lib/helper/format-text";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/* "₹1,500 – ₹3,000", "From ₹1,500", "Up to ₹3,000", or a prompt to ask when neither was given */
const priceLabel = (min: number, max: number) => {
    if (min > 0 && max > 0) return min === max ? rupees(min) : `${rupees(min)} – ${rupees(max)}`;
    if (min > 0) return `From ${rupees(min)}`;
    if (max > 0) return `Up to ${rupees(max)}`;
    return "Ask the clinic";
};

const ConditionName = ({ name, link }: { name: string, link: string }) => {
    if (!link) return <>{name}</>;
    //a site path is an internal link, anything else opens on its own
    return link.startsWith("/")
        ? <Link href={link} className="text-primary hover:underline">{name}</Link>
        : <a href={link} target="_blank" rel="noopener" className="text-primary hover:underline">{name}</a>;
};

/**
 * The listing page's local content: what the city's branch wrote about this category in this city.
 * Three sections, each shown only when it has something in it: an intro, the conditions treated
 * and the procedures done here with their local prices.
 *
 * A server component, so all of it is in the html search engines read, and it is all text the
 * branch wrote for this one city, which is what sets the page apart from the same list elsewhere.
 */
const CategoryCityContentSection = ({ content, specialistName, city, className = "" }: {
    content: TCategoryCityContent | null | undefined,
    specialistName: string,
    city: string,
    className?: string,
}) => {
    if (!content) return null;
    const cityName = capitalizeFirstLetter(city);
    //the admin writes the intro in a textarea, a blank line between paragraphs
    const paragraphs = (content.intro || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const conditions = content.conditions || [];
    const procedures = content.procedures || [];
    if (paragraphs.length === 0 && conditions.length === 0 && procedures.length === 0) return null;

    return (
        <div className={`space-y-6 ${className}`}>
            {paragraphs.length > 0 && (
                <section>
                    <h2 className="font-bold text-lg text-gray-800 mb-2">About {specialistName} care in {cityName}</h2>
                    <div className="space-y-3 fs-14 text-gray-700 leading-relaxed">
                        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                </section>
            )}

            {conditions.length > 0 && (
                <section>
                    <h2 className="font-bold text-lg text-gray-800 mb-3">Conditions treated by {specialistName} doctors in {cityName}</h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {conditions.map((c, i) => (
                            <li key={i} className="bg-white rounded-lg border border-gray-200 px-3 py-2.5">
                                <span className="flex items-center gap-1 font-semibold fs-14 text-gray-800">
                                    <ConditionName name={c.name} link={c.link} />
                                    {c.link && <BiChevronRight className="text-primary shrink-0" />}
                                </span>
                                {c.description && <span className="block fs-13 text-gray-500 mt-0.5">{c.description}</span>}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {procedures.length > 0 && (
                <section>
                    <h2 className="font-bold text-lg text-gray-800 mb-3">Procedures and costs in {cityName}</h2>
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                        <table className="w-full text-left fs-14">
                            <caption className="sr-only">Approximate cost of {specialistName} procedures in {cityName}</caption>
                            <thead className="bg-gray-50 text-gray-600 fs-13">
                                <tr>
                                    <th scope="col" className="px-3 py-2.5 font-semibold">Procedure</th>
                                    <th scope="col" className="px-3 py-2.5 font-semibold text-right whitespace-nowrap">Approx. cost</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700">
                                {procedures.map((p, i) => (
                                    <tr key={i} className="align-top">
                                        <th scope="row" className="px-3 py-2.5 font-medium text-gray-800">
                                            {p.name}
                                            {p.note && <span className="block fs-12 font-normal text-gray-500">{p.note}</span>}
                                        </th>
                                        <td className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">{priceLabel(p.price_min, p.price_max)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-2 fs-12 text-gray-500">Prices are approximate and vary by clinic and by case. Confirm with the doctor before treatment.</p>
                </section>
            )}
        </div>
    );
};

export default CategoryCityContentSection;
