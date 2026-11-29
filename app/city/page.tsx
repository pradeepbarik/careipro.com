import type { Metadata } from "next";
import useDeviceInfo from "@/lib/hooks/useDeviceInfo";
import PageVisitLogger from "../components/client-components/page-visit-logger";
//import { userSecreateKey } from '@/constants/storage_keys';
//import NeedHelpBtn from '@/app/components/mobile/need-help-btn';
import FooterMenu from '@/app/components/mobile/bottom-menu';
/* plain imports, not next/dynamic: these are async server components, and dynamic() wraps them in
   a Suspense of its own with an empty fallback, so the html streamed the header and footer first
   with nothing between them and the page then landed above the footer, a ~0.48 layout shift on
   every desktop city page. imported directly they suspend to app/loading.tsx, whose full height
   skeleton keeps the footer below the fold until the content replaces it. */
import CityHomeMobile from '@/app/components/pages/home/city-home.mobile';
import CityHomeDesktop from '@/app/components/pages/home/city-home.desktop';
type TProps = {
  params: { [key: string]: string },
  searchParams: { [key: string]: string }
}
export async function generateMetadata({ searchParams }: { searchParams: { city: string, state: string, town?: string } }): Promise<Metadata> {
  return {
    title: `Doctors, Clinics, Medicine,Caretakers & Home Care Services in ${searchParams.town ? searchParams.town + ", " : ""}${searchParams.city} | Careipro`,
    description: `Find doctors, book appointments, hire caretakers, body massage, pet care & medicine stores in ${searchParams.town ? searchParams.town + ", " : ""}${searchParams.city}. Trusted local healthcare services on Careipro`,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      }
    },
    alternates: {
      //canonical: `/${searchParams.city}-In-${searchParams.state}`, // Relative path will be combined with metadataBase
      canonical: `${searchParams.state.toLowerCase()}/${searchParams.city.toLowerCase().replace(" ", "-")}` // Relative path will be combined with metadataBase
    },
  }
}
const CityHomePage = ({ searchParams }: TProps) => {
  const { device, cookies } = useDeviceInfo();
  if (device.type === "mobile") {
    return (
      <>
        <CityHomeMobile state={searchParams.state} city={searchParams.city} town={searchParams.town} cookies={cookies} />
        {/* {!cookies[userSecreateKey] && <LoginToast style={{bottom:"4rem"}}/>} */}
        <PageVisitLogger data={{
          page_name: "city_home",
          state: searchParams.state,
          city: searchParams.city,
        }} />
        <FooterMenu cookies={cookies} searchParams={searchParams} />
      </>
    )
  } else {
    return (
      <>
        <CityHomeDesktop state={searchParams.state} city={searchParams.city} town={searchParams.town} cookies={cookies} />
        <PageVisitLogger data={{
          page_name: "city_home_desktop",
          state: searchParams.state,
          city: searchParams.city,
        }} />
      </>
    );
  }
}
export default CityHomePage