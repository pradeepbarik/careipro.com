import type { Metadata } from "next";
import useDeviceInfo from "@/lib/hooks/useDeviceInfo";
import PageVisitLogger from "../components/client-components/page-visit-logger";
//plain imports so the async page suspends to app/loading.tsx, see app/city/page.tsx for why
import PhysiotherapyMobile from './mobile/index';
import PhysiotherapyDesktop from './desktop/index';
type TProps = {
    params: { [key: string]: string },
    searchParams: { [key: string]: string }
}
export async function generateMetadata({ searchParams }: { searchParams: { city: string, state: string } }): Promise<Metadata> {
    return {
        title: `Find Best Physiotherapists in ${searchParams.city} | Expert Physical Therapy - careipro`,
        description: `Find best physiotherapists in ${searchParams.city}.Browse our list of expert physical therapists offering personalized care for pain relief, rehabilitation, and mobility improvement.`,
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
            }
        },
        alternates: {
            canonical: `https://careipro.com/${searchParams.state}/${searchParams.city}/Physiotherapy-Centers` // Relative path will be combined with metadataBase
        }
    }
}
const Physiotherapy = ({ searchParams }: TProps) => {
    const { device } = useDeviceInfo();
    if (device.type === "mobile") {
        return (
            <>
                <PhysiotherapyMobile state={searchParams.state} city={searchParams.city} />
                <PageVisitLogger data={{
                    page_name: "physiotherapy_home",
                    state: searchParams.state,
                    city: searchParams.city,
                }} />
            </>
        )
    }
    return (
        <>
            <PhysiotherapyDesktop state={searchParams.state} city={searchParams.city} />
            <PageVisitLogger data={{
                page_name: "physiotherapy_home",
                state: searchParams.state,
                city: searchParams.city,
            }} />
        </>
    )
}
export default Physiotherapy;