import { ImageResponse } from 'next/og';
import { OG_PRIMARY, OG_WIDTH, OG_HEIGHT, OG_HEADERS, loadOgLogo } from '../shared';

/**
 * The general Careipro preview card, for pages that are not about one city or one specialist,
 * such as /search. It takes no parameters, so it draws the same card for everyone.
 */
export const runtime = 'nodejs';

const SERVICES = ['Doctors', 'Clinics', 'Medicine stores', 'Lab tests', 'Caretakers'];

export async function GET() {
    const logo = await loadOgLogo();
    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
                <div style={{ height: 16, background: OG_PRIMARY, display: 'flex' }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 72px' }}>
                    {logo
                        ? <img src={logo} width={290} height={103} style={{ objectFit: 'contain' }} />
                        : <div style={{ fontSize: 48, fontWeight: 700, color: OG_PRIMARY }}>Careipro</div>}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontSize: 64, color: '#111827', lineHeight: 1.15 }}>
                            Find doctors, clinics and medicine stores near you
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: 28 }}>
                            {SERVICES.map((s) => (
                                <div key={s} style={{ display: 'flex', fontSize: 26, color: OG_PRIMARY, border: `2px solid ${OG_PRIMARY}`, borderRadius: 999, padding: '6px 22px', marginRight: 14, marginBottom: 10 }}>
                                    {s}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ display: 'flex', background: OG_PRIMARY, color: '#ffffff', fontSize: 30, padding: '14px 32px', borderRadius: 999 }}>
                            Book an appointment
                        </div>
                        <div style={{ display: 'flex', marginLeft: 24, fontSize: 28, color: '#6b7280' }}>careipro.com</div>
                    </div>
                </div>
            </div>
        ),
        { width: OG_WIDTH, height: OG_HEIGHT, headers: OG_HEADERS }
    );
}
