'use client'
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import 'swiper/css';
import 'swiper/css/pagination';
import { dynamicPageImage } from '@/lib/image';

type TPageImage = { image: string; altText: string; aspectRatio: string };

const imageStyle = (image: TPageImage) =>
    image.aspectRatio && image.aspectRatio !== 'original' ? { aspectRatio: image.aspectRatio.replace(':', '/') } : undefined;

const DynamicPageImages = ({ images, heading }: { images: TPageImage[], heading: string }) => {
    if (images.length === 0) return null;
    if (images.length === 1) {
        return (
            <div className='px-2 py-2'>
                <img
                    src={dynamicPageImage(images[0].image)}
                    alt={images[0].altText || heading}
                    className='w-full rounded-lg object-cover'
                    style={imageStyle(images[0])}
                />
            </div>
        );
    }
    return (
        <div className='px-2 py-2'>
            <Swiper
                pagination={{ dynamicBullets: true }}
                modules={[Pagination, Autoplay]}
                autoplay={true}
                autoHeight={true}
                className='rounded-lg overflow-hidden'
            >
                {images.map((image, i) =>
                    <SwiperSlide key={`dpage-image-${i}`}>
                        <img
                            src={dynamicPageImage(image.image)}
                            alt={image.altText || heading}
                            className='w-full object-cover'
                            style={imageStyle(image)}
                        />
                    </SwiperSlide>
                )}
            </Swiper>
        </div>
    );
};
export default DynamicPageImages;
