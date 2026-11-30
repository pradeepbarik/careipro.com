import Header from '@/app/components/mobile/header';
import PageHeading from '@/app/components/mobile/ui/page-heading';
import { TfetchDoctorsResponse, TConsultTimingsData } from '@/lib/hooks/useDoctors';
import type { TAd } from '@/lib/hooks/useAds';
import DoctorsCompareTable from '@/app/components/common/doctors-compare-table';
import CategoryCityContentSection from './city-content';
import LookingFor from './mobile/looking-for';
import FindBestDoctor from './mobile/find-best-doctor';
import { capitalizeFirstLetter } from '@/lib/helper/format-text';
import { doctorsBySpecialistPageUrl } from '@/lib/helper/link';
import Link from 'next/link';
import { BiCurrentLocation } from 'react-icons/bi';
import { SectionHeading } from '@/app/components/mobile/ui';
import BreadCrumbs from '@/app/components/mobile/breadcrumb';
import { LandscapeAd, StandardAd, WideAd } from '@/app/components/mobile/ads-container';
import SearchableDoctors from './mobile/searchable-doctors';
import NIsToOneDoctorsSliders from '@/app/components/mobile/doctors/vertical-slider';
import HelpMeChoose from '@/app/components/mobile/help-me-choose';
import dynamic from 'next/dynamic';
// personalised, client only - the result page itself stays the same cached page for everyone
const LookingForDoctors = dynamic(() => import('@/app/components/client-components/looking-for-doctors'), { ssr: false });
const DoctorListMobile = async ({ params, data, consultTimings, ads }: { params: any, data: TfetchDoctorsResponse, consultTimings: TConsultTimingsData, ads: { top: TAd[], landscape: TAd[] } }) => {
    const doctors = data.doctors.map(dr => ({
        ...dr,
        consult_dates: consultTimings[dr.service_location_id]?.consult_dates ?? []
    }));
    return (
        <>
            <Header template="SUBPAGE" headingElement='div' heading={data.specialist_name} showSearch={true} showProfile={true} state={params.state} city={params.city} />
            <div className=''>
                {/* picked on the server (page.tsx) so the slot is final in the html: no ad, no box */}
                {ads.top.length > 0 ? <div className='px-2'>
                    <WideAd page_type="doctor_list" category_ids={params.cat_id} city={params.city} limit={1} ad_selection="random" initialAds={ads.top} />
                </div> : <></>}
                {/* <FindBestDoctor /> */}
                {doctors.length === 0 ?
                    <>
                        <div className="px-2 py-4 flex justify-center">
                            <img src='/icon/no-data.png' className='h-32' />
                        </div>
                        <p className='text-center mb-4'>No Doctors found</p>
                    </> : <></>
                }
                <LookingForDoctors state={params.state} city={params.city} cat_id={params.cat_id} variant="mobile" />
                <PageHeading heading={data.seo_dt.h1} />
                <NIsToOneDoctorsSliders data={doctors.slice(0, 3)} type="DOCTOR" searchCatId={params.cat_id}/>
                {/* <TopDoctors doctors={doctors.slice(0, 4)} /> */}
                {ads.landscape.length > 0 ? <div className='px-2'>
                    <LandscapeAd page_type="doctor_list" category_ids={params.cat_id} city={params.city} limit={1} initialAds={ads.landscape} />
                </div> : <></>}
                {data.neabyCities.length > 0 && false ? <>
                    <div className="px-2">
                        <div className='bg-gray-100 flex'>
                            <h2 className='font-semibold px-2 py-2 fs-16 rounded-t-md border-l border-r border-t border-t-sky-400 border-l-sky-400 border-r-sky-400 w-full'>
                                <BiCurrentLocation className='color-primary inline-block mr-2' />
                                {capitalizeFirstLetter(data.specialist_name)} in Nearby cities of {capitalizeFirstLetter(params.city)}
                            </h2>
                        </div>
                        <div className='border border-sky-300 rounded-b-md px-2 py-1 flex flex-wrap gap-2 mb-2'>
                            {data.neabyCities.map((city) => (
                                <Link
                                    href={doctorsBySpecialistPageUrl(params.seo_url, `CATG${params.cat_id}-${params.group_cat}`, params.state, city.city)}
                                    key={city.city}
                                    className='px-2 py-2 border rounded-md bg-white text-center click font-medium'
                                >
                                    {capitalizeFirstLetter(city.city)}
                                </Link>
                            ))}
                        </div>
                    </div>
                </> : <></>}
            </div>
            <PageHeading heading={`${doctors.length}+ Doctors available in ${capitalizeFirstLetter(params.city)}`} />
            {doctors.length > 4 ? <div className='mt-2'>
                <SearchableDoctors doctors={doctors} city={params.city} specialist_name={data.specialist_name} markets={data.cityMarkets} nearbyCities={data.neabyCities} brandedHospitals={data.branded_hospitals || []} searchCatId={params.cat_id} />
            </div> : <></>}
            {data.cityMarkets.length > 0 && false ?
                <div className="px-2">
                    <div className='bg-gray-100'>
                        <h2 className='font-semibold px-2 py-2 fs-16 rounded-t-md border-l border-r border-t border-t-sky-400 border-l-sky-400 border-r-sky-400'>
                            <BiCurrentLocation className='color-primary inline-block mr-2' />
                            {capitalizeFirstLetter(data.specialist_name)} in other area of {capitalizeFirstLetter(params.city)}
                        </h2>
                        <div className='border border-sky-300 rounded-b-md px-2 py-1 flex flex-wrap gap-2 mb-2'>
                            {data.cityMarkets.map((city) => (
                                <Link
                                    href={doctorsBySpecialistPageUrl(params.seo_url, `CATG${params.cat_id}-${params.group_cat}`, params.state, params.city, { market_name: city.market_name })}
                                    key={city.city}
                                    className='px-2 py-2 border rounded-md bg-white text-center click font-medium'
                                >
                                    {capitalizeFirstLetter(city.market_name)}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div> : <></>
            }
            <LookingFor specialist_id={params.cat_id} campaign={"doctor listing page:" + data.specialist_name} />
            {/* what this city's branch wrote about the category: intro, conditions, procedures */}
            <CategoryCityContentSection
                content={data.city_content}
                specialistName={data.specialist_name}
                city={params.city}
                className="px-3 mt-6"
            />
            {/* the top doctors side by side, a plain table Google can lift as a featured snippet.
                it scrolls sideways at phone width */}
            <DoctorsCompareTable
                doctors={doctors}
                specialistName={data.specialist_name}
                city={params.city}
                searchCatId={params.cat_id}
                className="px-3 mt-6"
            />
            {data.faqs && data.faqs.length > 0 ? <>
                <div className="px-3 mt-6 mb-4">
                    <h2 className='font-bold text-lg text-gray-800 mb-4 flex items-center gap-2'>
                        Frequently Asked Questions
                    </h2>
                    <div className="space-y-1">
                        {data.faqs.map((faq, index) => (
                            <details
                                key={index}
                                className="group bg-white rounded-sm border border-gray-100 shadow-sm overflow-hidden"
                            >
                                <summary className="flex items-center justify-between cursor-pointer p-2 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start gap-3 pr-2">
                                        <span className="flex-shrink-0 w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-bold">
                                            {index + 1}
                                        </span>
                                        <span className="font-medium text-gray-800 text-sm leading-relaxed">
                                            {faq.question}
                                        </span>
                                    </div>
                                </summary>
                                <div className="px-4 pt-0">
                                    <div className="pl-9 border-l-2 border-primary/20 ml-3">
                                        <p className="text-gray-600 text-sm leading-relaxed">
                                            {faq.answer}
                                        </p>
                                    </div>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </> : <></>}
            <HelpMeChoose
                state={params.state}
                city={params.city}
                vertical="DOCTOR"
                page="doctors_list"
                specialist_id={params.cat_id ? parseInt(params.cat_id) : 0}
                heading={`Do you need help finding the right doctor?`}
                modalHeading="Help me find the right doctor"
            />
            <BreadCrumbs data={[
                { label: "Careipro", href: "https://careipro.com" },
                { label: capitalizeFirstLetter(params.city), href: `https://careipro.com/${params.state}/${params.city}` },
                { label: `Doctors in ${capitalizeFirstLetter(params.city)}`, href: `https://careipro.com/${params.state}/${params.city}/best-doctors` },
                { label: data.specialist_name },
            ]} />
        </>
    )
}
export default DoctorListMobile;