import { PageData } from '@/lib/hooks/useDpage';
import Form from '../mobile/form';
import DynamicPageImages from '../mobile/images';

/* article-width reading column, centered in the same bg-gray-100 shell the rest of the
   site's desktop pages use (see privacy-policy/desktop.tsx) - a dynamic page is
   admin-authored content (an article or a lead form), not a bespoke marketing layout. */
const PROSE_CLASSES = "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mb-2 [&_p]:mb-3 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:mb-3 [&_a]:text-primary [&_a]:underline [&_img]:rounded-lg [&_img]:my-3 text-gray-700";

const DynamicPageDesktop = ({ data, state, city, page_id, page_type }: { data: PageData, state: string, city: string, page_id: number, page_type: string }) => {
    return (
        <div className="min-h-screen bg-gray-100">
            <main className="max-w-3xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-1">{data.heading}</h1>
                {data.subHeading && <p className="text-gray-500 mb-5">{data.subHeading}</p>}

                {data.images && <DynamicPageImages images={data.images} heading={data.heading} />}

                <div className="flex flex-col gap-6 mt-6">
                    {data.sections.map((section, i) => {
                        const hasContent = section.sectionType === "form" || section.sectionType === "text" || section.sectionType === "section";
                        if (!hasContent && !section.heading && !section.subHeading) return null;
                        return (
                            <div key={`section-${i}`} className="bg-white rounded-xl border border-gray-200 p-6">
                                {(section.heading || section.subHeading) &&
                                    <div className="mb-4">
                                        {section.heading && <h2 className="text-xl font-bold text-gray-800">{section.heading}</h2>}
                                        {section.subHeading && <p className="text-gray-500 mt-1">{section.subHeading}</p>}
                                    </div>
                                }
                                {section.sectionType === "form" ? (
                                    <Form data={section} state={state} city={city} page_id={page_id} />
                                ) : (section.sectionType === "text" || section.sectionType === "section") ? (
                                    <div className={PROSE_CLASSES} dangerouslySetInnerHTML={{ __html: section.content }} />
                                ) : null}
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    )
}
export default DynamicPageDesktop;
