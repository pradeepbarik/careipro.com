import { readFile } from 'fs/promises';
import path from 'path';

/* shared by the share image routes under app/og, so every preview card carries the same brand */

//the theme's primary colour, globals.scss --rgb-primary-color
export const OG_PRIMARY = 'rgb(8, 145, 178)';
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
//a share card is rebuilt at most once a day per url
export const OG_HEADERS = { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' };

let logoDataUrl: string | null = null;
/** The logo as a data url, read once. Empty when the file is missing, callers draw the name instead. */
export const loadOgLogo = async () => {
    if (logoDataUrl === null) {
        try {
            const file = await readFile(path.join(process.cwd(), 'public', 'careipro-primary-logo.png'));
            logoDataUrl = `data:image/png;base64,${file.toString('base64')}`;
        } catch {
            logoDataUrl = '';
        }
    }
    return logoDataUrl;
};
