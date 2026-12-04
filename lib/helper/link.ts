import { capitalizeEachWordFirstLetter } from './format-text';
export const getCityCacheDir = (state: string, city: string, extraParams?: { market_name?: string, dir?: string }) => {
    if (extraParams && extraParams.market_name && extraParams.dir) {
        return `/cache/${state.toLowerCase().replace(" ", "-")}/${city.toLowerCase().replace(" ", "-")}/${extraParams.dir}/${extraParams.market_name.toLowerCase().replace(" ", "-")}/`;
    } else if (extraParams?.dir) {
        return `/cache/${state.toLowerCase().replace(" ", "-")}/${city.toLowerCase().replace(" ", "-")}/${extraParams.dir}/`;
    }
    return `/cache/${state.toLowerCase().replace(" ", "-")}/${city.toLowerCase().replace(" ", "-")}/`;
}
export const alllCategoriesPageLink = (state: string, city: string,town: string="") => {
    if (state == "" && city == "") {
        return `doctor-specialists-and-services`;
    }
    return `/${state.toLowerCase()}/${city.toLowerCase()}/doctor-specialists-and-services${town ? "-in-" + town.toLowerCase().replace(" ", "-") : ""}`;
}
export const cityPageLink = (state: string, city: string,market_name?:string) => {
    //return capitalizeEachWordFirstLetter(`${city}-In-${state}`).replace(" ", "-")
    if(market_name){
        return `/${state.toLowerCase()}/${market_name.toLowerCase().replace(" ", "-")}-in-${city.toLowerCase().replace(' ', '-')}`;
    }
    return `/${state.toLowerCase()}/${city.toLowerCase()}`;
}
/* every space is replaced, not only the first, so a city or town of three or more words still makes
   a path the doctors-list rewrite can match */
export const doctorsBySpecialistPageUrl = (seo_url: string, seo_id: string, state: string, city: string,extraParams?: { market_name?: string }) => {
    //return `/${seo_url}-In-${capitalizeEachWordFirstLetter(city)}-Of-${capitalizeEachWordFirstLetter(state)}/${seo_id}`
    return `/${state.toLowerCase()}/${city.toLowerCase().replace(/\s+/g, '-')}/${seo_url}${extraParams?.market_name ? `-in-${extraParams.market_name.toLowerCase().replace(/\s+/g, "-")}` : ""}/${seo_id}`;
}
/* links from a doctor's profile to the city's doctor list for each of the doctor's categories.
   groups are read in the order asked for and each group keeps the api's score order, so the first
   link of the first group is the doctor's main category. a category without seo_url or seo_id has
   no list page to go to and is left out, as is a category already seen in an earlier group. */
export type TDoctorCategoryLink = { cat_id: number, name: string, href: string, icon: string, group_category: string };
export const SPECIALIZATION_GROUPS = ["DOCTOR", "CARETAKER", "PETCARE", "RELAXATION", "PHYSIOTHERAPY"];
export const doctorCategoryLinks = (
    allSpecializations: Record<string, Array<{ cat_id: number, name: string, icon: string, seo_url: string, seo_id: string }>> | undefined,
    groups: string[],
    state: string,
    city: string,
): TDoctorCategoryLink[] => {
    if (!allSpecializations || !state || !city) return [];
    const seen = new Set<number>();
    const links: TDoctorCategoryLink[] = [];
    for (const group of groups) {
        for (const cat of allSpecializations[group] || []) {
            if (!cat.seo_url || !cat.seo_id || seen.has(Number(cat.cat_id))) continue;
            seen.add(Number(cat.cat_id));
            links.push({ cat_id: Number(cat.cat_id), name: cat.name, icon: cat.icon, group_category: group, href: doctorsBySpecialistPageUrl(cat.seo_url, cat.seo_id, state, city) });
        }
    }
    return links;
}
/* With no city known the city scoped path collapses to "///search". A browser reads a leading "//"
   as a protocol relative url and sends that to http://search/, so the header search box died with a
   dns error on every page before the city cookie was written. The unscoped route is a real page. */
export const searchPageUrl = (state: string, city: string) => {
    if (!state || !city) {
        return `/search`;
    }
    return `/${state.toLowerCase()}/${city.toLowerCase().replace(' ', '-')}/search`;
}
export const doctorDetailPageUrl = (params: { doctor_id: number, service_loc_id: number, clinic_id: number, seo_url: string, state: string, city: string, market_name: string, type: string }) => {
    // let url= `/${params.seo_url}-At-${params.market_name.replace(" ", "-")}-In-${params.city}-Of-${params.state}/`; 
    if(!params.type || params.type === 'DOCTOR'){
      let url = `/${params.state.toLowerCase().replace(" ", "-")}/${params.city.toLowerCase().replace(" ", "-")}/doctor/${params.seo_url}-${params.service_loc_id}`;
      return url;
    }
    if(params.type){
         let url = `/${params.state.toLowerCase().replace(" ", "-")}/${params.city.toLowerCase().replace(" ", "-")}/${params.type.toLowerCase()}/${params.seo_url}-${params.service_loc_id}`;
         return url;
    }
    let url = `/${params.state.toLowerCase()}/${params.city.toLowerCase()}/${params.seo_url}-In-${params.market_name.toLowerCase().replace(" ", "-")}/`;
    if (params.type === 'CARETAKER') {
        url += `CT${params.doctor_id}`;
    } else {
        url += `DR${params.doctor_id}`;
    }
    if (params.service_loc_id) {
        url += `-SL${params.service_loc_id}`;
    }
    if (params.clinic_id) {
        url += `-C${params.clinic_id}`;
    }else{
        url += `-C0`;
    }
    return url;
}
/**
 * Tags a doctor detail link with the category result page it was opened from.
 * The doctor has many specialties - this tells the personalised feed which one
 * the visitor was after. The detail page sets a canonical url, so the query
 * string never creates a duplicate page for search engines.
 */
export const withSearchCategory = (url: string, cat_id?: string | number) => {
    if (!cat_id || !Number(cat_id)) return url;
    return `${url}${url.includes("?") ? "&" : "?"}cat_id=${Number(cat_id)}`;
}
export const clinicDetailpageUrl = (params: { seo_url: string, state: string, city: string, market_name: string, bid: string,business_type?:string, }) => {
    if(params.business_type && params.business_type.toLowerCase() === "medicinestore"){
        return `/${params.state.toLowerCase()}/${params.city.toLowerCase().replace(' ', '-')}/medical-store-in-${params.market_name.replace(/ /g, "-")}/${params.seo_url}-${params.bid}`;
    }
    //return `/${params.seo_url}-At-${capitalizeEachWordFirstLetter(params.market_name).replace(" ", "-")}-In-${capitalizeEachWordFirstLetter(params.city).replace(" ", "-")}-of-${capitalizeEachWordFirstLetter(params.state).replace(" ", "-")}/${params.bid}`;
    return `/${params.state.toLowerCase()}/${params.city.toLowerCase().replace(' ', '-')}/${params.seo_url}-In-${params.market_name.toLowerCase().replace(" ", "-")}/${params.bid}`;
}
export const clinicsBySpecialistPageUrl = (seo_url: string, seo_id: string, state: string, city: string, market_name: string) => {
    //  return `/${seo_url}${market_name ? "-At-" + capitalizeEachWordFirstLetter(market_name).replace(" ", "-") : ""}-In-${capitalizeEachWordFirstLetter(city)}-Of-${capitalizeEachWordFirstLetter(state)}/CLINICS-${seo_id}`;
    if (market_name) {
        return `/${state.toLowerCase()}/${city.toLowerCase().replace(' ', '-')}/${seo_url}-In-${market_name.toLowerCase().replace(" ", "-")}/CLINICS-${seo_id}`;
    } else {
        return `/${state.toLowerCase()}/${city.toLowerCase().replace(' ', '-')}/${seo_url}/CLINICS-${seo_id}`;
    }
}
export const categoryResultPageLink = (params: { state: string, city: string,town?: string, seo_url: string, seo_id: string, group_category: string }) => {
    if (params.group_category === "CLINIC") {
        //return `/${params.seo_url}-In-${capitalizeEachWordFirstLetter(params.city)}-Of-${capitalizeEachWordFirstLetter(params.state)}/CLINICS-${params.seo_id}`;
        return `/${params.state.toLowerCase()}/${params.city.toLowerCase().replace(' ', '-')}/${params.seo_url}${params.town? "-in-" + params.town.toLowerCase().replace(" ", "-") : ""}/CLINICS-${params.seo_id}`;
    }
    //return `/${params.seo_url}-In-${capitalizeEachWordFirstLetter(params.city)}-Of-${capitalizeEachWordFirstLetter(params.state)}/${params.seo_id}`;
    return `/${params.state.toLowerCase()}/${params.city.toLowerCase()}/${params.seo_url}${params.town? "-in-" + params.town.toLowerCase().replace(" ", "-") : ""}/${params.seo_id}`;
    
}
export const upiPaymentLink = (upiid: string, total_amount: number, message: string) => {
    return `upi://pay?pa=${upiid}&pn=&am=${total_amount}&cu=INR`;
}
/* the same shape the api builds for the store list links, /odisha/bhadrak/medicine-stores/{seo_url}-{bid}.
   the older /pharmacies/ form still opens the page, this is the one search engines are told about */
export const medicineStoreDtlpgLink= (params: { seo_url: string, state: string, city: string, market_name: string, bid: string }) => {
    const slug = (text: string) => text.trim().toLowerCase().replace(/\s+/g, '-');
    return `/${slug(params.state)}/${slug(params.city)}/medicine-stores/${params.seo_url}-${params.bid}`;
}
/* the store list for one market, e.g. /odisha/bhadrak/medicine-stores-in-bhadrak-town. the page
   turns the hyphens back into spaces before asking the api, which matches the market by its name */
export const medicineStoreListLink = (params: { state: string, city: string, market_name?: string }) => {
    const slug = (text: string) => text.trim().toLowerCase().replace(/\s+/g, '-');
    return `/${slug(params.state)}/${slug(params.city)}/medicine-stores${params.market_name ? `-in-${slug(params.market_name)}` : ''}`;
}
/* one category's stores in one market, e.g. /odisha/bhadrak/ayurvedic-medicine-stores-in-bhadrak-town/CATG201.
   the category seo_url already ends in some spelling of "medicine stores" (Ayurvedic-medicne-stores),
   that tail is dropped so the address doesn't say it twice. matches the category-medicine-stores rewrite */
export const medicineStoreCategoryLink = (params: { state: string, city: string, market_name: string, seo_url: string, cat_id: number }) => {
    const slug = (text: string) => text.trim().toLowerCase().replace(/\s+/g, '-');
    const name = slug(params.seo_url).replace(/-medic[a-z]*(-stores?)?$/, '') || 'medicine';
    return `/${slug(params.state)}/${slug(params.city)}/${name}-medicine-stores-in-${slug(params.market_name)}/CATG${params.cat_id}`;
}
export const hirePersonalAssistantPageUrl =(state: string, city: string) => {
    //same leading "//" trap as searchPageUrl, the rewrite target is a real route on its own
    if (!state || !city) {
        return `/hire-assistant`;
    }
    return `/${state.toLowerCase().replace(" ", "-")}/${city.toLowerCase().replace(" ", "-")}/hire-personal-assistant`;
}
/* /odisha/bhadrak/ambulance/unicare-ambulance-AMB153-ORBHC - the bid carries the provider id, so
   the detail page can resolve the provider without the slug having to stay stable. */
export const ambulanceProviderDetailUrl = (params: { seo_url: string, state: string, city: string, bid: string }) => {
    return `/${params.state.toLowerCase().replace(/ /g, '-')}/${params.city.toLowerCase().replace(/ /g, '-')}/ambulance/${params.seo_url}-${params.bid}`;
}
