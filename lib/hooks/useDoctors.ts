import { cache } from 'react';
import { fetchJson, IResponse } from '@/lib/services/http-server';
import { TDoctor, TDoctorDetail, TDoctorvailableData } from '../types/doctor';
import { TSeodt } from '../types';
import { get_current_datetime } from '@/lib/helper/date-time';
import { TSectionBanner, TSiteBanner, TPopularDoctor } from '../types/home-page';
import { TShortVideo } from "@/lib/helper/short-video";
export type TDoctorsPageData = {
    site_banners?: TSiteBanner[],
    short_videos?: TShortVideo[],
    /* the city's pinned doctors, present only where a popular_doctors section is enabled. the same
       list and shape the city home page carries, so the same component renders it */
    popularDoctors?: TPopularDoctor[],
    specialists: Array<{
        id: number,
        name: string,
        icon: string,
        short_description: string,
        seo_url: string,
        seo_id: string
    }>,
    sections: Array<{
        heading: string,
        viewType: string,
        section_type: string,
        doctors_count: number,
        view_all_url: string,
        // a popular_doctors section carries only its heading, the doctors sit at the top level
        doctors: Array<TDoctor>,
        banners?: Array<TSectionBanner>
    }>
}
export const fetchDoctorsPageData = async (state: string, city: string) => {
    try {
        const res = await fetchJson<TDoctorsPageData>(`/cache/${state}/${city}/doctors-page.json`);
        return res;
    } catch (err: any) {
        const { data } = await fetchJson<IResponse<TDoctorsPageData>>(`/init-cache/doctors-page-data?state=${state.replace(' ', '-')}&city=${city.replace(' ', '-')}`,true);
        return data;
    }
}
export type TfetchDoctorsResponse = {
    specialist_name: string,
    seo_dt: TSeodt,
    doctors: TDoctor[],
    branded_hospitals?: Array<{ label: string, value: string }>,
    neabyCities: Array<{
        city: string,
        state: string,
        thumbIcon: string,
        market_name: string
    }>,
    cityMarkets: Array<{
        city: string,
        state: string,
        thumbIcon: string,
        market_name: string
    }>,
    faqs?: Array<{
        question: string,
        answer: string,
    }>,
    /* what the city's branch wrote about this category, from settings > categories > city content.
       absent in cache files written before the field existed, null when nothing was written.
       the intro's placeholders are already filled in by the api */
    city_content?: TCategoryCityContent | null
}
export type TCategoryCityContent = {
    intro: string,
    conditions: Array<{ name: string, description: string, link: string }>,
    procedures: Array<{ name: string, price_min: number, price_max: number, note: string }>,
}
export const fetchDoctors = cache(async (params: { state: string, city: string, town?: string, cat_id: number, group_category: string, seo_url: string }) => {
    let date = get_current_datetime(true);
    try {
        const res = await fetchJson<TfetchDoctorsResponse>(`/cache/${params.state.toLowerCase()}/${params.city.toLowerCase()}${params.town ? `/${params.town.toLowerCase().replace(" ", "-")}` : ""}/doctors/catid-${params.cat_id}/${date}.json`);
        return { data: res };
    } catch (err: any) {
        const res = await fetchJson<IResponse<TfetchDoctorsResponse>>(`/get-doctors-list?state=${params.state}&city=${params.city}&cat_id=${params.cat_id}&group_category=${params.group_category}&page=1&seo_url=${params.seo_url}&town=${params.town || ""}`);
        return { data: res.data };
    }
})
export const fetchDoctorDetail = cache(async (params: {
    doctor_id: number,
    clinic_id: number,
    service_loc_id: number,
    state: string,
    city: string,
    market_name: string,
    seo_url: string
}) => {
    try {
        //the /cache/ read is never held, fetchJson does that for every cache file
        const res = await fetchJson<TDoctorDetail>(`/cache/${params.state.toLowerCase()}/${params.city.toLowerCase()}/doctor-details/SL${params.service_loc_id}/details.json`);
        return { data: res };
    } catch (ex) {
        //answers only while that file is missing, which is exactly when a setting has just changed
        const res = await fetchJson<IResponse<TDoctorDetail>>(`/get-doctor-detail?state=${params.state}&city=${params.city}&service_loc_id=${params.service_loc_id}&seo_url=${params.seo_url}`, false, { revalidate: 0 });
        return { data: res.data };
    }
});
export type TConsultTimingsData = Record<string, {
    availability: string,
    doctor_id: number,
    consult_dates: Array<{
        date: string,
        first_session_start_time: string,
        first_session_end_time: string,
        second_session_start_time: string,
        second_session_end_time: string,
        third_session_start_time?: string,
        third_session_end_time?: string
    }>
}>
export const fetchDoctorsConsultingTimings = cache(async (state: string, city: string): Promise<TConsultTimingsData> => {
    try {
        const res = await fetchJson<TConsultTimingsData>(`/cache/${state.toLowerCase()}/${city.toLowerCase()}/doctors-consulting-timings.json`);
        return res;
    } catch {
        const res = await fetchJson<IResponse<TConsultTimingsData>>(`/init-doctors-consulting-timings?state=${state}&city=${city}`);
        return res.data;
    }
})

export const fetchDoctorAvailableTime = async (service_loc_id: number) => {
    try {
        const res = await fetchJson<IResponse<TDoctorvailableData>>(`/get-doctor-available-time?service_loc_id=${service_loc_id}`);
        return res.data;
    } catch (err: any) {
        return { available_date: "", available_on: "", first_session_start_time: "", first_session_end_time: "", second_session_start_time: "", second_session_end_time: "" }
    }
}

export type TDoctorReview = {
    id: number,
    rating: number,
    review_date: string,
    experience: string,
    user_name: string,
    patient_name: string | null,
    is_public: number,
    review_tags: Array<{ tag: string }>
}
export const fetchDoctorReviews = cache(async (params: { state: string, city: string, service_loc_id: number, doctor_id: number, clinic_id: number }) => {
    try {
        const res = await fetchJson<{ reviews: TDoctorReview[],summary:{
            doctor_id: number,
            clinic_id: number,
            avg_rating: number,
            total_rating: number,
            total_review: number,
            one_star: number,
            two_star: number,
            three_star: number,
            four_star: number,
            five_star: number
        }|null }>(`/cache/${params.state.toLowerCase()}/${params.city.toLowerCase()}/doctor-details/SL${params.service_loc_id}/reviews.json`);
        console.log("Fetched reviews from cache for service_loc_id:", params.service_loc_id, res);
        return res;
    } catch (err: any) {
        const res = await fetchJson<IResponse<{ reviews: TDoctorReview[],summary:{
            doctor_id: number,
            clinic_id: number,
            avg_rating: number,
            total_rating: number,
            total_review: number,
            one_star: number,
            two_star: number,
            three_star: number,
            four_star: number,
            five_star: number
        }|null }>>(`/get-doctor-reviews?state=${params.state}&city=${params.city}&service_loc_id=${params.service_loc_id}&doctor_id=${params.doctor_id}&clinic_id=${params.clinic_id}`);
        return res.data;
    }
})