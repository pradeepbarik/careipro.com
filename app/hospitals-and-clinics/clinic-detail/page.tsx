import type { Metadata } from "next";
import dynamic from 'next/dynamic';
import { fetchClinicDetail } from '@/lib/hooks/useClinics';
import PageVisitLogger from "@/app/components/client-components/page-visit-logger";
import JsonLd from "@/app/components/common/json-ld";
import { moment, dateTimeFormat } from "@/lib/helper/date-time";
import useDeviceInfo from "@/lib/hooks/useDeviceInfo";
/* ./mobile is still imported for the section components mobile-v2 builds on, but its own page
   layout is no longer rendered: mobile-v2 is the mobile clinic detail page now. */
const ClinicDetailMobile = dynamic(() => import('./mobile-v2'));
const ClinicDetailDesktop = dynamic(() => import('./desktop'));
export async function generateMetadata({ searchParams }: { searchParams: any }): Promise<Metadata> {
    const { data } = await fetchClinicDetail({ state: searchParams.state, city: searchParams.city, clinic_bid: `${searchParams.business_type || 'C'}${searchParams.clinic_id}-${searchParams.state_city}`, clinic_id: searchParams.clinic_id, market_name: searchParams.market_name });
    return {
        title: data.clinic_info.page_title,
        description: data.clinic_info.meta_description,
        alternates: {
            canonical: data.pageUrl,
        },
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
            }
        },
    }
}
const ClinicDetail = async ({ searchParams }: { searchParams: { seo_url: string, state: string, city: string, clinic_id: number, state_city: string, market_name: string, sub_page: string, business_type?: string } }) => {
    const { device } = useDeviceInfo();
    let { data } = await fetchClinicDetail({ state: searchParams.state, city: searchParams.city, clinic_bid: `${searchParams.business_type || 'C'}${searchParams.clinic_id}-${searchParams.state_city}`, clinic_id: searchParams.clinic_id, market_name: searchParams.market_name });
    const pageUrl = `https://careipro.com${data.pageUrl}`;
    /* dateModified belongs to the WebPage: schema.org only defines it on a CreativeWork, which is
       why the doctor page hangs it off a WebPage node too. The stored value is IST wall clock, so
       the offset is stamped on with keepLocalTime rather than converted, which keeps the output
       right whatever zone the server runs in. Left off entirely for a clinic nobody has gone over,
       since a guessed date is worse than no claim about freshness at all. */
    const detailsModified = data.clinic_info.last_update_time
        ? moment(data.clinic_info.last_update_time, dateTimeFormat).utcOffset("+05:30", true).format()
        : "";
    return (
        <>
            <JsonLd
                id="json-ld-clinic-detail"
                data={{
                    "@context": "https://schema.org",
                    "@type": "WebPage",
                    "@id": pageUrl,
                    "url": pageUrl,
                    "name": data.clinic_info.page_title,
                    "description": data.clinic_info.meta_description,
                    "inLanguage": "en-IN",
                    "isPartOf": {
                        "@type": "WebSite",
                        "name": "Careipro",
                        "url": "https://careipro.com/",
                    },
                    ...(detailsModified ? { "dateModified": detailsModified } : {})
                }}
            />
            {device.type === "mobile"
                ? <ClinicDetailMobile data={data} searchParams={searchParams} />
                : <ClinicDetailDesktop data={data} searchParams={searchParams} />}
            <PageVisitLogger data={{
                page_type: "detail",
                page_name: "clinic_detail",
                section_name: "initial_load",
                state: searchParams.state,
                city: searchParams.city,
                clinic_id: searchParams.clinic_id,
                vertical: "CLINIC"
            }} />
        </>
    )
}
export default ClinicDetail;