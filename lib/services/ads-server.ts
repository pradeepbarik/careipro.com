import 'server-only';
import { API_BASE_URL } from '@/constants/server-apis';
import type { TAd, TAdPageType } from '@/lib/hooks/useAds';

/* Picks an ad slot's ads while the page renders, so the slot arrives in the html already at its
   final size. Fetching from the browser after hydration meant the slot was 0px in the html, grew
   to a 2:1 skeleton, then either stayed or collapsed again: two layout shifts at the top of the
   page, which is where they hurt CLS the most.

   Three things here are deliberate:

   1. Never cached. ad_selection "random" is meant to rotate per visitor, and these pages render
      per request anyway, so a held response would only pin one ad for everyone.

   2. Never throws and never waits long. An ad is never the thing the visitor came for, so a slow
      or failing ads api must cost the page at most AD_TIMEOUT_MS and an empty slot, not an error
      page. Callers run this inside Promise.all with the page's own data.

   3. Sends ratelimit_passkey. /ads/get-ads is limited to 30 calls a minute per ip, and every call
      from here comes from this server's one ip, so without the passkey the whole site would share
      those 30 and the slot would go quietly empty under any real traffic. */
const AD_TIMEOUT_MS = 800;

export const fetchAdsServer = async (params: {
    page_type: TAdPageType,
    category_ids?: string,
    city?: string,
    asp_ratio?: string,
    limit?: number,
    ad_selection?: 'random' | 'weighted',
}): Promise<TAd[]> => {
    const query = new URLSearchParams({
        page_type: params.page_type,
        limit: String(params.limit ?? 1),
        ad_selection: params.ad_selection ?? 'random',
    });
    if (params.category_ids) query.append('category_ids', params.category_ids);
    if (params.city) query.append('city', params.city);
    if (params.asp_ratio) query.append('asp_ratio', params.asp_ratio);
    const url = `${API_BASE_URL}/ads/get-ads?${query.toString()}`;
    try {
        const headers: Record<string, string> = {};
        if (process.env.RATELIMIT_PASSKEY) {
            headers['ratelimit_passkey'] = process.env.RATELIMIT_PASSKEY;
        }
        const response = await fetch(url, {
            cache: 'no-store',
            headers,
            signal: AbortSignal.timeout(AD_TIMEOUT_MS),
        });
        if (!response.ok) {
            if (response.status === 429) {
                console.warn('fetchAdsServer: rate limited, is RATELIMIT_PASSKEY set?', url);
            }
            return [];
        }
        const result = await response.json();
        return result?.code === 200 && Array.isArray(result.data) ? result.data : [];
    } catch (err: any) {
        console.error('fetchAdsServer error:', url, err?.message);
        return [];
    }
};
