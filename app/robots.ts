import type { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
    //   {
    //     userAgent: 'Googlebot',
    //     allow: ['/'],
    //     disallow: '/private/',
    //   },
      {
        userAgent: '*',
        allow: ['/'],
        // /login and /my-profile are kept out of search by their noindex meta;
        // disallowing them here would stop Google from ever seeing that tag
        disallow: ['/og/', '/um-api/', '/api/', '/*?_rsc='],
      },
      // Link-preview bots honour robots.txt and need /og/ images for share cards.
      // A bot with its own group ignores the '*' group, so these stay allowed.
      {
        userAgent: ['Twitterbot', 'LinkedInBot', 'facebookexternalhit', 'WhatsApp', 'Slackbot', 'TelegramBot'],
        allow: ['/'],
      },
      {
        userAgent: ['AhrefsBot'],
        disallow: ['/og/', '/um-api/', '/api/', '/*?_rsc='],
        crawlDelay: 10,
      },
      {
        userAgent: ['PetalBot', 'SemrushBot', 'DotBot', 'MJ12bot'],
        disallow: ['/'],
      },
    ],
    sitemap: 'https://careipro.com/sitemap.xml',
  }
}