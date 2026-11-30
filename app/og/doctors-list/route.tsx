import { ImageResponse } from 'next/og';
import { fetchDoctors } from '@/lib/hooks/useDoctors';
import { OG_PRIMARY as PRIMARY, OG_WIDTH as WIDTH, OG_HEIGHT as HEIGHT, OG_HEADERS, loadOgLogo as loadLogo } from '../shared';

/**
 * The 1200x630 preview image WhatsApp, Facebook and X show when a doctor list page is shared.
 *
 * It takes the same identifiers as the page (state, city, cat_id, group_cat, seo_url, town) and
 * looks the heading and count up itself, rather than taking the text to draw from the url. A url
 * that carried the text would let anyone render any words they like under the Careipro name.
 *
 * fetchDoctors reads the same daily cache file the page does, so the image says what the page says.
 */
export const runtime = 'nodejs';

export async function GET(request: Request) {
    const q = new URL(request.url).searchParams;
    const params = {
        state: q.get('state') || '',
        city: q.get('city') || '',
        town: q.get('town') || undefined,
        cat_id: Number(q.get('cat_id')) || 0,
        group_category: q.get('group_cat') || '',
        seo_url: q.get('seo_url') || '',
    };

    let heading = 'Find the best doctors near you';
    let count = 0;
    if (params.state && params.city && params.cat_id) {
        try {
            const { data } = await fetchDoctors(params);
            heading = data.seo_dt.h1 || heading;
            count = data.doctors.length;
        } catch {
            //an unknown page still gets a branded card rather than a broken image
        }
    }
    const logo = await loadLogo();

    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
                <div style={{ height: 16, background: PRIMARY, display: 'flex' }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 72px' }}>
                    {logo
                        ? <img src={logo} width={290} height={103} style={{ objectFit: 'contain' }} />
                        : <div style={{ fontSize: 48, fontWeight: 700, color: PRIMARY }}>Careipro</div>}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontSize: heading.length > 60 ? 54 : 64, fontWeight: 700, color: '#111827', lineHeight: 1.15 }}>
                            {heading}
                        </div>
                        <div style={{ display: 'flex', marginTop: 28, fontSize: 32, color: '#4b5563' }}>
                            {count > 0 ? `${count}+ doctors · Fees, timings & online booking` : 'Fees, timings & online booking'}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ display: 'flex', background: PRIMARY, color: '#ffffff', fontSize: 30, fontWeight: 700, padding: '14px 32px', borderRadius: 999 }}>
                            Book an appointment
                        </div>
                        <div style={{ display: 'flex', marginLeft: 24, fontSize: 28, color: '#6b7280' }}>careipro.com</div>
                    </div>
                </div>
            </div>
        ),
        {
            width: WIDTH,
            height: HEIGHT,
            //the count changes as doctors join, a day matches the page's own cache file
            headers: OG_HEADERS,
        }
    );
}
