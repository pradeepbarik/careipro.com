/**
 * Structured data as a plain <script type="application/ld+json">, so it is in the html the server
 * sends. next/script was used for this before, but it injects its script from javascript after
 * hydration, so crawlers that read the html saw no structured data at all and Google only found
 * it if it rendered the page.
 *
 * `<` is escaped because the json carries text people typed, a doctor's description or a patient's
 * review, and a literal "</script>" in it would end the tag early and let the rest run as html.
 * < is the same character to a json parser, so the data itself is unchanged.
 */
const JsonLd = ({ id, data }: { id?: string, data: string | object | null | undefined }) => {
    if (!data) return null;
    const json = typeof data === "string" ? data : JSON.stringify(data);
    return (
        <script
            id={id}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
        />
    );
};

export default JsonLd;
