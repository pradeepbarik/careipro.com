/**
 * Crawlers that render JS (AhrefsBot, Googlebot, headless tools) would
 * otherwise create guest users and page-visit rows on every page they render.
 * Client-side only - returns false during SSR.
 */
const BOT_UA = /bot|crawl|spider|slurp|ahrefs|semrush|mj12|petal|bingpreview|facebookexternalhit|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|python-requests|curl|wget|phantomjs|puppeteer|playwright|selenium/i;

let cached: boolean | null = null;

export const isBot = (): boolean => {
    if (typeof navigator === 'undefined') return false;
    if (cached === null) {
        cached = navigator.webdriver === true || BOT_UA.test(navigator.userAgent || '');
    }
    return cached;
};

export default isBot;
