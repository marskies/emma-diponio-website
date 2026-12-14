import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { P } from './brand';
import { SITE } from './site';

// Share image (1200x630) drawn at build time for each article, in Emma's
// brand: navy, cream and gold, Playfair Display and DM Sans, with her photo.
// This is what shows on Facebook, LinkedIn, iMessage and in Google Discover,
// so no article ever needs a photo to look finished when shared.

export const OG_SIZE = { width: 1200, height: 630 };

const fontFile = (name) => fs.readFile(path.join(process.cwd(), 'assets', 'fonts', name));

let assets = null;
async function loadAssets() {
  if (assets) return assets;
  const [playfair, dmSans, dmSansMedium, headshot] = await Promise.all([
    fontFile('playfair-display-latin-500-normal.woff'),
    fontFile('dm-sans-latin-400-normal.woff'),
    fontFile('dm-sans-latin-500-normal.woff'),
    fs.readFile(path.join(process.cwd(), 'public', 'emma-headshot.jpg')),
  ]);
  assets = {
    fonts: [
      { name: 'Playfair Display', data: playfair, weight: 500, style: 'normal' },
      { name: 'DM Sans', data: dmSans, weight: 400, style: 'normal' },
      { name: 'DM Sans', data: dmSansMedium, weight: 500, style: 'normal' },
    ],
    headshot: `data:image/jpeg;base64,${headshot.toString('base64')}`,
  };
  return assets;
}

export async function renderShareImage({ eyebrow, title }) {
  const { fonts, headshot } = await loadAssets();
  const long = title.length > 70;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: `linear-gradient(160deg, ${P.navy} 0%, ${P.navyMid} 100%)`,
          fontFamily: 'DM Sans',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div style={{ width: '56px', height: '2px', background: P.gold }} />
            <div style={{ fontSize: 22, letterSpacing: '5px', textTransform: 'uppercase', color: P.gold, fontWeight: 500 }}>
              {eyebrow}
            </div>
          </div>
          <div
            style={{
              marginTop: '34px',
              fontFamily: 'Playfair Display',
              fontSize: long ? 56 : 66,
              lineHeight: 1.15,
              color: P.white,
              maxWidth: '1000px',
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={headshot} width={72} height={72} style={{ borderRadius: '36px', border: `2px solid ${P.gold}`, objectFit: 'cover' }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'Playfair Display', fontSize: 28, color: P.white }}>{SITE.name}</div>
            <div style={{ fontSize: 20, color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>
              Diagnostic radiology and longevity medicine · emmadiponiomd.com
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts }
  );
}
