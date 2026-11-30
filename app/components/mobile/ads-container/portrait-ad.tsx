'use client';

import { useAds, TAd, TAdPageType } from '@/lib/hooks/useAds';
import AdMedia from './ad-media';

type PortraitAddProps = {
    page_type: TAdPageType;
    category_ids?: string;
    city?: string;
    limit?: number;
    showPlaceholder?: boolean; // Show placeholder when no ads available
    ad_selection?: 'random' | 'weighted'; // Ad selection strategy
    // Ads picked on the server with fetchAdsServer(..., asp_ratio '9:16'). The slot is then final in
    // the html and never shifts the page. An empty array renders nothing, with no browser fetch.
    //
    // Without it this slot never loads: the early returns below leave no element for containerRef,
    // so the observer that starts the browser fetch has nothing to watch.
    initialAds?: TAd[];
};

const PortraitAd = ({ page_type, category_ids, city, limit = 1, showPlaceholder = false, ad_selection = 'random', initialAds }: PortraitAddProps) => {
    const { ads, loading, error, containerRef, handleAdClick } = useAds({
        page_type,
        category_ids,
        city,
        limit,
        asp_ratio: '9:16', // Portrait aspect ratio
        ad_selection,
        initialAds,
    });

    if (initialAds !== undefined && ads.length === 0) {
        return null;
    }

    if (loading) {
        return (
            <div className="w-full h-96 bg-gray-100 animate-pulse rounded-lg" />
        );
    }

    if (!loading && (error || ads.length === 0)) {
        return showPlaceholder ? (
            <div className="w-full h-96 bg-gray-100 animate-pulse rounded-lg" />
        ) : null;
    }

    const ad = ads[0];

    return (
        <div ref={containerRef} className="w-full my-2" data-nosnippet>
            <div
                data-ad-id={ad._id}
                onClick={() => handleAdClick(ad)}
                className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
            >
                <AdMedia ad={ad} />
                <div className="absolute top-1 right-1 bg-black/50 text-white text-xs px-2 py-0.5 rounded">
                    Ad
                </div>
            </div>
        </div>
    );
};

export default PortraitAd;
