import { AiFillStar } from "react-icons/ai";

type TRating = { value: string, count: number };

/**
 * The rating a doctor's structured data claims, or null when it claims none.
 *
 * Read from the ld+json on purpose, not from doctor.rating. The api fills doctor.rating and
 * doctor.rating_count with a random 4.1-4.7 and 9-30 for a doctor nobody has rated, so those fields
 * cannot tell a real rating from an invented one. The markup's aggregateRating is only written from
 * the stored rating, which counts verified booking_review rows alone, and is left out when there
 * are none. Showing exactly what the markup says is also what Google asks for: a rating in the
 * structured data that visitors cannot see on the page is treated as spam markup.
 */
export const ratingFromLdJson = (ldjson: unknown): TRating | null => {
    let data: any = ldjson;
    if (typeof data === "string") {
        try { data = JSON.parse(data); } catch { return null; }
    }
    const agg = data?.aggregateRating;
    const value = parseFloat(agg?.ratingValue);
    const count = parseInt(agg?.ratingCount);
    if (!(value > 0) || !(count > 0)) return null;
    return { value: value.toFixed(1), count };
};

/** The visible half of a doctor's aggregateRating markup. Renders nothing when there is none. */
const VerifiedRating = ({ ldjson, className = "" }: { ldjson: unknown, className?: string }) => {
    const rating = ratingFromLdJson(ldjson);
    if (!rating) return null;
    return (
        <span
            className={`inline-flex items-center gap-1 fs-12 text-gray-600 ${className}`}
            title={`Rated ${rating.value} out of 5 by ${rating.count} patients who booked through Careipro`}
        >
            <span className="inline-flex items-center gap-0.5 rounded-md bg-green-600 text-white font-bold px-1.5 leading-5">
                {rating.value}<AiFillStar className="shrink-0" />
            </span>
            <span>{rating.count} patient {rating.count === 1 ? "rating" : "ratings"}</span>
        </span>
    );
};

export default VerifiedRating;
