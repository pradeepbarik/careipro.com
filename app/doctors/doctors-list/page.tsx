import type { Metadata } from "next";
import JsonLd from '@/app/components/common/json-ld';
import { permanentRedirect, RedirectType } from 'next/navigation'
import dynamic from 'next/dynamic';
import PageVisitLogger from '@/app/components/client-components/page-visit-logger';
import { CategoryFeedTracker } from '@/app/components/client-components/feed-tracker';
import { fetchDoctors, fetchDoctorsConsultingTimings } from '@/lib/hooks/useDoctors';
import useDeviceInfo from "@/lib/hooks/useDeviceInfo";
import { fetchAdsServer } from "@/lib/services/ads-server";
const DoctorListMobile = dynamic(() => import("@/app/doctors/doctors-list/mobile"));
const DoctorListDesktop = dynamic(() => import("@/app/doctors/doctors-list/desktop"));
export async function generateMetadata({ searchParams }: { searchParams: any }): Promise<Metadata> {
    const data = await fetchDoctors({ state: searchParams.state, city: searchParams.city, cat_id: searchParams.cat_id, group_category: searchParams.group_cat, seo_url: searchParams.seo_url, town: searchParams.town });
    return {
        title: data.data.seo_dt.title,
        description: data.data.seo_dt.meta_description,
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
            }
        },
        alternates: {
            canonical: `https:/careipro.com/${data.data.seo_dt.seo_url}`
            //canonical:`/${searchParams.seo_url}-In-${searchParams.city}-Of-${searchParams.state}/CATG${searchParams.cat_id}-${searchParams.group_cat}` // Relative path will be combined with metadataBase
           // canonical: `https://careipro.com/${searchParams.state.toLowerCase().replace(" ", "-")}/${searchParams.city.toLowerCase().replace(" ", "-")}/${searchParams.seo_url}${searchParams.town ? `-in-${searchParams.town.toLowerCase().replace(" ", "-")}` : ""}/CATG${searchParams.cat_id}-${searchParams.group_cat}` // Relative path will be combined with metadataBase
        }
    }
}
const DoctorsList = async ({ searchParams }: { searchParams: any }) => {
    const { device } = useDeviceInfo();
    const isMobile = device.type === "mobile";
    const [data, consultTimings, topAds] = await Promise.all([
        fetchDoctors({ state: searchParams.state, city: searchParams.city, town: searchParams.town, cat_id: searchParams.cat_id, group_category: searchParams.group_cat, seo_url: searchParams.seo_url }),
        fetchDoctorsConsultingTimings(searchParams.state, searchParams.city),
        //the ad at the top of the page (2:1 on mobile, the 12:1 strip on desktop), picked here so it
        //is in the html at its final size
        fetchAdsServer({ page_type: "doctor_list", category_ids: searchParams.cat_id, city: searchParams.city, asp_ratio: isMobile ? "2:1" : "12:1", limit: 1, ad_selection: "random" })
    ]);
    // if (data.data.seo_dt.short_seo_url !== searchParams.seo_url) {
    //     permanentRedirect("/" + data.data.seo_dt.seo_url, RedirectType.push);
    //     return <></>
    // }
    //the structured data and the visit log are the same either way, only the body differs
    return (<>
            {isMobile
                ? <DoctorListMobile params={searchParams} data={data.data} consultTimings={consultTimings} topAds={topAds} />
                : <DoctorListDesktop params={searchParams} data={data.data} consultTimings={consultTimings} topAds={topAds} />}
            <PageVisitLogger data={{
                page_type: "listing",
                page_name: "doctors_list",
                state: searchParams.state,
                city: searchParams.city,
                cat_id: searchParams.cat_id,
                group_category: searchParams.group_cat,
                vertical: "DOCTOR"
            }} />
            <CategoryFeedTracker cat_id={searchParams.cat_id} />
            <JsonLd id="ldjson-doctor-list" data={data.data.seo_dt.ldjson} />
            <JsonLd id="ldjson-faq" data={data.data.seo_dt.faqLdJson} />
            <JsonLd id="ldjson-breadcrumb" data={{
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement":[
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://careipro.com/"
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": searchParams.city,
                            "item": `https://careipro.com/${searchParams.state.toLowerCase().replace(" ", "-")}/${searchParams.city.toLowerCase().replace(" ", "-")}`
                        },
                        {
                            "@type": "ListItem",
                            "position": 3,
                            "name": data.data.seo_dt.h1,
                            "item": `https://careipro.com/${data.data.seo_dt.seo_url}`
                        }
                    ]
                }} />
        </>)
}
export default DoctorsList;