import { cache } from 'react';
import { fetchJson, getCityCachePath, IResponse } from '@/lib/services/http-server';
import { TClinic, TClinicTopDoctor } from '../types/clinic';
import { TSeodt } from '../types';
import { get_current_datetime } from '@/lib/helper/date-time';
import { TSectionBanner } from '../types/home-page';
export type TClinicsPageData = {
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
        clinics_count: number,
        view_all_url: string,
        clinics: Array<TClinic>
        banners?: Array<TSectionBanner>
    }>,
    primary_market: string
}
export const fetchClinicsPageData = async (state: string, city: string) => {
    try {
        const res = await fetchJson<TClinicsPageData>(`/cache/${state.replace(" ", "-").toLowerCase()}/${city.replace(" ", "-").toLowerCase()}/clinics-page.json`,false,{revalidate:0});//never held here, the admin can change the order of clinics and add/remove them from a section, and the api rewrites this file when they do
        return res;
    } catch (err: any) {
        const res = await fetchJson<IResponse<TClinicsPageData>>(`/init-cache/clinics-page-data?state=${state}&city=${city}`);
        return res.data;
    }
}
export type TfetchClinicsListResponse = {
    specialist_name: string,
    /* heading written for this category in the admin. null when none was set */
    h1_tag: string | null,
    seo_dt: TSeodt, clinics: TClinic[]
}
export const fetchClinicsList = cache(async (params: { state: string, city: string, market_name: string, cat_id: number, group_category: string }) => {
    try {
        let date = get_current_datetime(true);
        const res = await fetchJson<TfetchClinicsListResponse>(`/cache/${params.state.replace(" ", "-").toLowerCase()}/${params.city.replace(" ", "-").toLowerCase()}/clinics/${params.market_name.toLowerCase().replace(" ", "-")}/catid-${params.cat_id}/${date}.json`);
        return { data: res };
    } catch (err: any) {
        const res = await fetchJson<IResponse<TfetchClinicsListResponse>>(`/get-clinics-list?state=${params.state}&city=${params.city}&market_name=${params.market_name}&cat_id=${params.cat_id}&group_category=${params.group_category}`);
        return { data: res.data };
    }
})
export const fetchClinicTopDoctors = cache(async (params: { state: string, city: string, market_name: string }) => {
    try {
        const res = await fetchJson<{
            [clinic_id: string]: {
                total_doctor: number,
                topDoctors: TClinicTopDoctor[]
            }
        }>(`${getCityCachePath(params.state, params.city, { market_name: params.market_name, dir: "clinics" })}/clinics-top-doctors.json`, true);
        return { data: res }
    } catch (err: any) {
        const res = await fetchJson<IResponse<{
            [clinic_id: string]: {
                total_doctor: number,
                topDoctors: TClinicTopDoctor[]
            }
        }>>(`/init-cache/clinics-top-doctors?state=${params.state}&city=${params.city}&market_name=${params.market_name}`);
        return { data: res.data }
    }
})
export type TclinicReviews = {
    clinic_info: { id: number, name: string, pageUrl: string },
    reviews: NonNullable<TclinicDetail["reviews"]>,
    rating_spread: Record<string, number>
}
/* Every public review, unlike clinic detail which carries only the newest six.
   Served from the json the api writes beside the clinic's details.json, falling back to
   the api itself when that file has not been generated yet. */
export const fetchClinicReviews = cache(async (params: { state: string, city: string, clinic_bid: string, clinic_id: number }) => {
    try {
        const data = await fetchJson<TclinicReviews>(`/cache/${params.state.replace(" ", "-").toLowerCase()}/${params.city.replace(" ", "-").toLowerCase()}/clinic-details/${params.clinic_bid}/reviews.json`);
        return data;
    } catch (err: any) {
        const res = await fetchJson<IResponse<TclinicReviews>>(`/get-clinic-reviews?clinic_id=${params.clinic_id}`);
        return res.data;
    }
})
export type TclinicDetail = {
    clinic_info: {
        id: number;
        name: string;
        email: string;
        mobile: string;
        location: string;
        city: string;
        locality: string;
        location_lat: number;
        location_lng: number;
        status: string;
        approved: number;
        verified: number;
        active: number;
        logo: string | null;
        seo_url: string;
        page_title: string;
        meta_description: string;
        branch_id: 1;
        is_prime: 1;
        alt_mob_no: string | null;
        state: string | null;
        market_name: string;
        category: string;
        bid: string;
        partner_type: string;
        business_type: string;
        whatsapp_number: string | null,
        whatsapp_channel_link: string | null,
        tag_line: string | null,
        enable_enquiry: number,
        show_patients_feedback: number,
        rating: number | null,
        medicine_home_delivery: number,
        medicine_min_order_tag: string | null,
        medicine_delivery_time_tag: string | null,
        open_time: string | null,
        recommended_doctors: string | null,
        //free text the clinic writes about itself in branch settings, may hold line breaks
        about_clinic?: string | null,
        rating_cnt: number | null,
        review_cnt: number | null,
        discount_msg: string | null,
        sample_home_collection: number,
        sample_home_collection_charge: number,
        partner_with: string | null,
        established_year: number | null,
        crm_contact_number: string | null,
        crm_name: string | null,
        patient_support_contact_no: string | null,
        /* numbers the clinic shows in place of its own. The first is already resolved into mobile by
           the api, so the call actions need nothing here; the rest are listed beside it. Absent from
           cache files written before this was added. */
        display_contact_numbers?: string[],
        /* when a staff member last went over this clinic's details in the branch dashboard. Null for
           a record untouched since, and absent from cache files written before this was added */
        last_update_time?: string | null
    },
    /* added by the clinic from the branch admin. source is derived there from the url,
       but rows saved before that was added will not have it */
    socialMediaVideos?: Array<{
        url: string,
        title: string,
        aspect_ratio: string,
        source?: string
    }>,
    /* last 6 public reviews, newest first */
    reviews?: Array<{
        id: number,
        rating: number,
        review_date: string,
        /* often empty, plenty of reviews are tags only */
        experience: string | null,
        visited_for: string | null,
        replay: string | null,
        user_name: string | null,
        review_tags: Array<{ tag: string, score?: number, topic?: string, sub_topic?: string }>,
        /* who was seen. null when the doctor record has since been removed */
        doctor_id: number,
        service_loc_id: number,
        doctor_name: string | null,
        doctor_seo_url: string | null
    }>,
    /* counts across every public review, not just the six listed */
    rating_spread?: Record<string, number>,
    /* distinct people who rated this clinic 4 or 5, across all ratings not just public ones */
    total_liked?: number,
    /* city wide support contacts, used when the clinic has none of its own */
    city_settings?: {
        patient_support_contact_no: string | null,
        patient_support_staff_name: string | null,
        support_time_message: string | null,
        city_manager_name: string | null,
        city_manager_contact_no: string | null
    } | null,
    hasBanner: boolean,
    banners: Array<{ image: string, device_type: string, redirection_url: string, banner_description: string, upload_time: string }>,
    timing: {
        clinic_id: number;
        sunday: number;
        sunday_1st_session_start: string;
        sunday_1st_session_end: string;
        sunday_2nd_session_start: string;
        sunday_2nd_session_end: string;
        monday: number;
        monday_1st_session_start: string;
        monday_1st_session_end: string;
        monday_2nd_session_start: string;
        monday_2nd_session_end: string;
        tuesday: number;
        tuesday_1st_session_start: string;
        tuesday_1st_session_end: string;
        tuesday_2nd_session_start: string;
        tuesday_2nd_session_end: string;
        wednesday: number;
        wednesday_1st_session_start: string;
        wednesday_1st_session_end: string;
        wednesday_2nd_session_start: string;
        wednesday_2nd_session_end: string;
        thursday: number;
        thursday_1st_session_start: string;
        thursday_1st_session_end: string;
        thursday_2nd_session_start: string;
        thursday_2nd_session_end: string;
        friday: number;
        friday_1st_session_start: string;
        friday_1st_session_end: string;
        friday_2nd_session_start: string;
        friday_2nd_session_end: string;
        saturday: number;
        saturday_1st_session_start: string;
        saturday_1st_session_end: string;
        saturday_2nd_session_start: string;
        saturday_2nd_session_end: string
    },
    specializations: Record<string, Array<{
        id: number;
        name: string;
        parent_id: number;
        icon: string;
        seo_url: string;
        page_title: string;
        meta_description: string;
        group_category: string;
        seo_id: string;
        score: number | null;
        doctor_ids: string;
        service_price:string | null;
        service_price_display:string | null;
        facility:string | null;
        available:number | null;
    }>>,
    doctors: Record<string, {
        id: number;
        doctor_id: number;
        clinic_id: number;
        service_charge: number;
        site_service_charge: number;
        availability: string;
        slno_type: string;
        consulting_time: string;
        sunday: number;
        sunday_1st_session_start: string;
        sunday_1st_session_end: string;
        sunday_2nd_session_start: string;
        sunday_2nd_session_end: string;
        monday: 0;
        monday_1st_session_start: string;
        monday_1st_session_end: string;
        monday_2nd_session_start: string;
        monday_2nd_session_end: string;
        tuesday: number;
        tuesday_1st_session_start: string;
        tuesday_1st_session_end: string;
        tuesday_2nd_session_start: string;
        tuesday_2nd_session_end: string;
        wednesday: number;
        wednesday_1st_session_start: string;
        wednesday_1st_session_end: string;
        wednesday_2nd_session_start: string;
        wednesday_2nd_session_end: string;
        thursday: number;
        thursday_1st_session_start: string;
        thursday_1st_session_end: string;
        thursday_2nd_session_start: string;
        thursday_2nd_session_end: string;
        friday: number;
        friday_1st_session_start: string;
        friday_1st_session_end: string;
        friday_2nd_session_start: string;
        friday_2nd_session_end: string;
        saturday: number;
        saturday_1st_session_start: string;
        saturday_1st_session_end: string;
        saturday_2nd_session_start: string;
        saturday_2nd_session_end: string;
        doctor_name: string;
        profile_pic: string;
        short_name: string | null;
        gender: string;
        experience: number;
        position: string;
        description: string | null;
        seo_url: string;
        registration_no: string | null;
        category: string;
        qualification_disp: string;
        specialists: string;
        business_type: string;
    }>,
    totalDoctors: number,
    /* doctor ids in the order the clinic arranged them */
    doctor_display_orders?: number[],
    /* every live announcement the clinic has posted, including ones aimed at one of its doctors.
       the doctor page shows only that doctor's; the clinic page is the whole board. */
    announcements?: Array<{
        title: string,
        message: string,
        created_at: string,
        expiry_date: string,
        expiry_type: 'forever' | 'datetime',
    }>,
    /* only present for a clinic with business_type 'AMBULANCE'; its fleet occupies the place a
       clinic's doctors take on the detail page */
    ambulances?: Array<{
        id: number,
        vehicle_no: string,
        vehicle_type: string,
        title: string,
        photo: string,
        driver_name: string,
        driver_mobile: string,
        base_fare: string,
        per_km_charge: string,
        facilities: string,
        /** json array of {from,to,distance_km,fare,note} */
        service_routes: string,
        available_24x7: number,
    }>,
    pageUrl: string,
}
export const fetchClinicDetail = cache(async (params: { state: string, city: string, market_name: string, clinic_id: number, clinic_bid: string }) => {
    try {
        let data = await fetchJson<TclinicDetail>(`/cache/${params.state.replace(" ", "-").toLowerCase()}/${params.city.replace(" ", "-").toLowerCase()}/clinic-details/${params.clinic_bid}/details.json`,false,{revalidate:0});//never held here, the admin can change the order of doctors and add/remove them from a clinic, and the api rewrites this file when they do
        return { data: data }
    } catch (err: any) {
        const res = await fetchJson<IResponse<TclinicDetail>>(`/get-clinic-detail?state=${params.state}&city=${params.city}&clinic_id=${params.clinic_id}`,true,{revalidate:0});//this answers only while the cache file above is missing, which is exactly when the data has just changed, so it is never held either
        return { data: res.data }
    }
})