import { PageData } from '@/lib/hooks/useDpage';
import Header from '@/app/components/mobile/header';
import Form from './form';
import DynamicPageImages from './images';
const DynamicPage = ({ data, state, city, page_id, page_type }: { data: PageData, state: string, city: string, page_id: number, page_type: string }) => {
    return (
        <>
            <Header heading={data.heading} template="SUBPAGE" />
            {data.images && <DynamicPageImages images={data.images} heading={data.heading} />}
            {data.sections.map((section, i) =>
                <div key={`section-${i}`}>
                    {(section.heading || section.subHeading) &&
                        <div className="px-2 py-2">
                            {section.heading && <h2 className="font-semibold fs-17">{section.heading}</h2>}
                            {section.subHeading && <p className="fs-14 text-gray-500 mt-0.5">{section.subHeading}</p>}
                        </div>
                    }
                    {section.sectionType === "form" ? <>
                        <Form data={section} state={state} city={city} page_id={page_id} />
                    </> : (section.sectionType === "text" || section.sectionType === "section") ? <>
                    <div className="px-2 py-2" dangerouslySetInnerHTML={{__html:section.content}}></div>
                    </> : <>
                    </>}
                </div>
            )}
        </>
    )
}
export default DynamicPage;