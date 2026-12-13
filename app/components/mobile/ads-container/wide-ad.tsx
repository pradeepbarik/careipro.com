'use client';

import { useAds, TAd, TAdPageType } from '@/lib/hooks/useAds';
import AdMedia from './ad-media';

type WideAdProps = {
    page_type: TAdPageType;
    category_ids?: string;
    city?: string;
    limit?: number;
    showPlaceholder?: boolean; // Show placeholder when no ads available
    ad_selection?: 'random' | 'weighted'; // Ad selection strategy
    // Ads picked on the server with fetchAdsServer(..., asp_ratio '2:1'). Pass this for a slot near
    // the top of the page: the slot is then final in the html and never shifts the layout. An empty
    // array renders nothing at all, with no fetch from the browser.
    initialAds?: TAd[];
    // Set when this slot sits above the fold with nothing else there yet to compete with (e.g. right
    // under the header on a list page). Skips `loading="lazy"` so the browser starts fetching the
    // image immediately instead of waiting to confirm it's near the viewport - lazy-loading an
    // above-the-fold image only delays LCP, it never protects anything from it.
    eager?: boolean;
};

const WideAd = ({ page_type, category_ids, city, limit = 1, showPlaceholder = false, ad_selection = 'random', initialAds, eager = false }: WideAdProps) => {
    const { ads, loading, error, containerRef, handleAdClick } = useAds({
        page_type,
        category_ids,
        city,
        limit,
        asp_ratio: '2:1', // Wide aspect ratio
        ad_selection,
        initialAds,
    });

    if (initialAds !== undefined && ads.length === 0) {
        return null;
    }

    // Always render the container div so ref gets attached
    return (
        <div ref={containerRef} className="w-full my-2" data-nosnippet>
            {loading && (
                <div className="w-full bg-gray-100 animate-pulse rounded-lg" style={{ aspectRatio: '2/1' }} />
            )}

            {!loading && (error || ads.length === 0) && showPlaceholder && (
                <div className="w-full bg-gray-100 animate-pulse rounded-lg" style={{ aspectRatio: '2/1' }} />
            )}

            {!loading && !error && ads.length > 0 && (
                <div
                    data-ad-id={ads[0]._id}
                    onClick={() => handleAdClick(ads[0])}
                    className="relative w-full bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ aspectRatio: '2/1' }}
                >
                    <AdMedia ad={ads[0]} fit="contain" eager={eager} />
                </div>
            )}
        </div>
    );
};

export default WideAd;
