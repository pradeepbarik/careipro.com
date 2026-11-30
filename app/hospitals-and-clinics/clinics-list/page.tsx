import type { Metadata } from "next";
import dynamic from 'next/dynamic'
import useDeviceInfo from "@/lib/hooks/useDeviceInfo";
import { fetchClinicsList, fetchClinicTopDoctors } from '@/lib/hooks/useClinics';
import PageVisitLogger from "@/app/components/client-components/page-visit-logger";
import { fetchAdsServer } from "@/lib/services/ads-server";
const ClinicListMobile = dynamic(() => import('./mobile'));
const ClinicListDesktop = dynamic(() => import('./desktop'));
export async function generateMetadata({ searchParams }: { searchParams: any }): Promise<Metadata> {
    const data = await fetchClinicsList({ state: searchParams.state, city: searchParams.city, cat_id: searchParams.cat_id, group_category: searchParams.group_cat, market_name: searchParams.market_name })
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
        alternates:{
        canonical: `https://careipro.com/${searchParams.state.toLowerCase().replace(" ", "-")}/${searchParams.city.toLowerCase().replace(" ", "-")}/${searchParams.seo_url}-In-${searchParams.market_name}/CLINICS-CATG${searchParams.cat_id}-${searchParams.group_cat}` // Relative path will be combined with metadataBase
        }
    }
}
const Clinics = async ({ searchParams }: { searchParams: any }) => {
    const { device } = useDeviceInfo();
    const isMobile = device.type === "mobile";
    //every ad slot on the page is picked here, beside the page's own data, so each one is in the html
    //at its final size and none of them moves the page after it loads
    const adFor = (asp_ratio: string) => fetchAdsServer({ page_type: "clinic_list", category_ids: searchParams.cat_id, city: searchParams.city, asp_ratio, limit: 1, ad_selection: "random" });
    const none = Promise.resolve([]);
    let [clinicListData, clinicSTopDoctorsData, topAds, landscapeAds, portraitAds] = await Promise.all([
        fetchClinicsList({ state: searchParams.state, city: searchParams.city, market_name: searchParams.market_name, cat_id: searchParams.cat_id, group_category: searchParams.group_cat }),
        fetchClinicTopDoctors({ state: searchParams.state, city: searchParams.city, market_name: searchParams.market_name }),
        //mobile: the wide ad at the top. desktop: the two in the side rail
        isMobile ? adFor("2:1") : none,
        isMobile ? none : adFor("16:9"),
        isMobile ? none : adFor("9:16"),
    ])
    const visitLog = (
        <PageVisitLogger data={{
            page_type: "listing",
            page_name: "clinics_list",
            state: searchParams.state,
            city: searchParams.city,
            cat_id: searchParams.cat_id,
            group_category: searchParams.group_cat,
            vertical: "CLINIC"
        }} />
    );
    if (isMobile) {
        return (<>
            <ClinicListMobile params={searchParams} data={clinicListData.data} topDoctorsData={clinicSTopDoctorsData.data} topAds={topAds} />
            {visitLog}
        </>)
    } else {
        /* the visit is logged on both, a desktop listing view counts the same as a mobile one */
        return (<>
            <ClinicListDesktop params={searchParams} data={clinicListData.data} topDoctorsData={clinicSTopDoctorsData.data} ads={{ landscape: landscapeAds, portrait: portraitAds }} />
            {visitLog}
        </>)
    }
}
export default Clinics;