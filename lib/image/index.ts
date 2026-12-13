const ASSET_URL=process.env.NEXT_PUBLIC_ASSETS_URL
export const doctorSpecialityIcon=(icon:string)=>{
    if(icon===''){
        return '';
    }
    return `${ASSET_URL}/images/doctor-specialist/${icon}`;
}
export const verticalIcon=(icon:string)=>{
    return `${ASSET_URL}/images/verticals/${icon}`;
}
export const getIconUrl=(icon:string)=>{
    return `${ASSET_URL}/images/icons/${icon}`;
}
export const getCityIcon=(icon:string)=>{
    if(icon){
        return `${ASSET_URL}/images/city-icon/${icon}`;
    }else{
        return `${ASSET_URL}/images/city-icon/default-city.png`;
    }
}
export const doctorProfilePic=(image:string)=>{
    if(image){
        return `${ASSET_URL}/images/profile/doctor/${image}`;
    }else{
        return `${ASSET_URL}/images/profile/doctor/default.webp`;
    }
}
export const clinicProfilePic=(image:string)=>{
    if(image){
        return `${ASSET_URL}/images/clinic/${image}`;
    }else{
        return `${ASSET_URL}/images/clinic/default_clinic.jpg`;
    }
}
export const clinicBannerImage=(image:string)=>{
    return `${ASSET_URL}/images/banners/${image}`;
}
export const popularClinicBanner=(image:string)=>{
    return `${ASSET_URL}/images/popular-clinic-banner/${image}`;
}
export const getMarketingBanner=(image:string)=>{
    return `${ASSET_URL}/images/marketing_banner/${image}`;
}
export const adSrc=(image: string)=>{
  // if image is a full URL, return as is
  if (/^https?:\/\//i.test(image)) {
    return image;
  }
  return `${ASSET_URL}/ads/${image}`;
}
export const mediaUrl=(src: string)=>{
  if(!src){
    return '';
  }
  // if src is a full URL, return as is
  if (/^https?:\/\//i.test(src)) {
    return src;
  }
  return `${ASSET_URL}/media/${src}`;
}/** clinic_ambulances.photo holds a path relative to this folder, eg "C153/OD22AB1234-171.jpg" */
export const ambulancePhoto=(image:string)=>{
    if(/^https?:\/\//i.test(image)){
        return image;
    }
    return `${ASSET_URL}/images/ambulance/${image}`;
}
export const dynamicPageImage=(image:string)=>{
    if(!image){
        return '';
    }
    if(/^https?:\/\//i.test(image)){
        return image;
    }
    return `${ASSET_URL}/images/dynamic-page/${image}`;
}
