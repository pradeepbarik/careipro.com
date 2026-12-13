export type TDoctor = {
    service_location_id: number,
    doctor_id: number,
    clinic: string,
    clinic_id: number,
    city: string,
    contact_no: string,
    location_lat: number,
    location_lng: number,
    service_charge: number,
    doctor_name: string,
    business_type: string,
    position: string,
    qualification_disp: string,
    experience: number,
    doctor_seo_url: string,
    gender: string,
    doctor_profile_pic: string,
    market_name: string,
    locality: string,
    state: string,
    specialists?: string,
    branded_hospital?: string,
    availability: string,
    ldjson?: string,
    display_consulting_timing?: Array<{
        label: string,
        value: string[]
    }>,
    consult_dates?: Array<{
        date: string,
        first_session_start_time: string | null,
        first_session_end_time: string | null,
        second_session_start_time: string | null,
        second_session_end_time: string | null,
        third_session_start_time?: string | null,
        third_session_end_time?: string | null
    }>,
    matched_consult_date?: {
        date: string,
        first_session_start_time: string | null,
        first_session_end_time: string | null,
        second_session_start_time: string | null,
        second_session_end_time: string | null,
        third_session_start_time?: string | null,
        third_session_end_time?: string | null
    }
}
export type TWeeklyConsultingTiming = {
    sunday: number,
    sunday_1st_session_start: string,
    sunday_1st_session_end: string,
    sunday_2nd_session_start: string,
    sunday_2nd_session_end: string,
    monday: number,
    monday_1st_session_start: string,
    monday_1st_session_end: string,
    monday_2nd_session_start: string,
    monday_2nd_session_end: string,
    tuesday: number,
    tuesday_1st_session_start: string,
    tuesday_1st_session_end: string,
    tuesday_2nd_session_start: string,
    tuesday_2nd_session_end: string,
    wednesday: number,
    wednesday_1st_session_start: string,
    wednesday_1st_session_end: string,
    wednesday_2nd_session_start: string,
    wednesday_2nd_session_end: string,
    thursday: number,
    thursday_1st_session_start: string,
    thursday_1st_session_end: string,
    thursday_2nd_session_start: string,
    thursday_2nd_session_end: string,
    friday: number,
    friday_1st_session_start: string,
    friday_1st_session_end: string,
    friday_2nd_session_start: string,
    friday_2nd_session_end: string,
    saturday: number,
    saturday_1st_session_start: string,
    saturday_1st_session_end: string,
    saturday_2nd_session_start: string,
    saturday_2nd_session_end: string,
}
export type TSlnoGroup = {
    group_name: string,
    group_name_for_user: string,
    limit: number,
    booking_start: string,
    booking_complete_time: string,
    message: string
}
export type TSimilarDoctor = {
    service_location_id: number,
    doctor_id: number,
    clinic: string,
    clinic_id: number,
    contact_no: string,
    service_charge: string,
    place: string,
    location: string,
    doctor_name: string,
    position: string,
    doctor_seo_url: string,
    doctor_profile_pic: null | string,
    qualification_disp: string,
    experience: number,
    market_name: string,
    city: string,
    state: string,
    specialist_id: string,
    specialist_name: string,
    rating: string,
    total_liked: number,
    business_type: string,
    specialty: string|null
}
export type TDoctorDetail = TWeeklyConsultingTiming & {
    id: number,
    profile_last_update_time: string | null,
    doctor_id: number,
    clinic: string,
    clinic_id: number,
    service_charge: string,
    site_service_charge: string,
    availability: string,
    slno_type: string,
    consulting_time: string,
    doctor_name: string,
    profile_pic: string,
    short_name: null | string,
    gender: 'male' | 'female',
    experience: number,
    position: string,
    description: null | string,
    seo_url: string,
    registration_no: null | string,
    category: null | string,
    qualification_disp: string,
    specialization: null | string,
    clinic_name: string,
    /* the number every call action should use: the service location's own display number when it
       has one, otherwise the clinic's. Already resolved by the api, so nothing here re-decides it */
    clinic_mobile: string,
    //every number the service location wants shown; clinic_mobile is the first of them
    display_contact_numbers?: string[],
    clinic_city: string,
    clinic_location: string,
    clinic_locality: string,
    location_lat: number,
    location_lng: number,
    clinic_logo: null | string,
    clinic_seo_url: string,
    clinic_state: string,
    clinic_market: string,
    whatsapp_number: string,
    whatsapp_channel_link: string,
    clinic_dtlpg_url?: string,
    other_doc_cnt?: number,
    rating?: number,
    rating_count?: number,
    review_count?: number,
    specialty:string|null,
    branded_hospital?: string|null,
    active?: number,
    topReviews?: Array<{
        id:number,
        rating: number,
        review_date: string,
        experience: string,
        user_name: string,
        patient_name: string,
        review_tags: Array<{ tag: string }>,
    }>,
    offers?: Array<any>,
    doctor_availability?: {
        date: string;
        first_session_start_time: string;
        first_session_end_time: string;
        second_session_start_time: string;
        second_session_end_time: string;
        service_loc_id: number;
    },
    settings: {
        payment_type: string,
        token_amount: number,
        advance_booking_enable: number,
        emergency_booking_close: number,
        booking_close_message: string,
        book_by: 'app' | 'call' | 'manually',
        show_group_name_while_booking: number,
        prime_member_only_booking: number,
        raw_information: string,
        appointment_book_mode: string,
        allow_booking_request: number,
        slot_allocation_mode: string,
        mon_limit: number,
        mon_booking_start_time: string,
        tue_limit: number,
        tue_booking_start_time: string,
        wed_limit: number,
        wed_booking_start_time: string,
        thu_limit: number,
        thu_booking_start_time: string,
        fri_limit: number,
        fri_booking_start_time: string,
        sat_limit: number,
        sat_booking_start_time: string,
        sun_limit: number,
        sun_booking_start_time: string,
        enable_enquiry: number,
        show_patients_feedback: number,
        patient_info_required?: Array<{ label: string, key: string, type: string, value: string, display_to: "user" | "clinic_staff" | "all" }>
        display_consulting_timing?: null | Array<{ label: string, value: string[] }>,
        display_booking_timing?: null | Array<{ label: string, value: string[] }>,
        show_similar_business?: number
    }
    slno_groups?: Array<TSlnoGroup>,
    allSpecializations: {
        [group_category: string]: {
            cat_id: number,
            name: string,
            icon: string,
            short_description: string, seo_url: string, group_category: string, seo_id: string
        }[]
    },
    business_type: string,
    partner_type: string,
    total_liked?: number,
    similar_doctors?: TSimilarDoctor[],
    treated_health_conditions?: Array<{
        condition: string,
        severity_levels: string[],
        no_of_cases: number | ""
    }>,
    treatments_available?: string[],
    attributes?: Record<string, { name: string, values: string[] }>,
    media_category?: Array<{
        category: string,
        count: number
    }>,
    media?: Array<{
        media_type?: string,
        media_url?: string,
        media_description?: string,
        display_order?: number,
        category?: string,
        aspect_ratio?: string,
    }>,
    faqs?:{
        mainEntity: Array<{
            name: string,
            acceptedAnswer: {
                text: string
            }
        }>
    },
    announcements?: Array<{
        title: string,
        message: string,
        created_at: string,
        expiry_date: string,
        expiry_type: 'forever' | 'datetime',
    }>,
    seo_dt: {
        seo_url: string,
        short_seo_url: string
        title: string,
        description: string,
        h1: string,
        ldjson: string
    },
    rurl?: string,
    /* careipro's own contact for this doctor's clinic, the same fields the clinic detail response
       carries on clinic_info. optional because a doctor with no clinic has none of them. */
    crm_name?: string,
    crm_contact_number?: string,
    patient_support_contact_no?: string,
    //the city wide fallback, used when the clinic has no support number of its own
    city_settings?: {
        patient_support_contact_no?: string | null,
        patient_support_staff_name?: string | null,
        support_time_message?: string | null,
        //careipro's internal contact for the city, never shown to a patient
        city_manager_name?: string | null,
        city_manager_contact_no?: string | null,
    } | null,
}
export type TDoctorvailableData = {
    available_date: string,
    available_on: string,
    first_session_start_time: string,
    first_session_end_time: string,
    second_session_start_time: string,
    second_session_end_time: string
}