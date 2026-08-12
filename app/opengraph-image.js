import { ImageResponse } from 'next/og';
import { DEFAULT_CHILD } from '@/lib/stories';
import {
  OG_SIZE, OG_CONTENT_TYPE, C, ogFonts, FREDOKA, NUNITO,
  WaxBackground, Wordmark, crayonKit, dollUri, dollHeight, DOODLE,
} from '@/lib/og';

export const alt = 'cerita.sekartu, buku cerita dengan si kecil sebagai tokoh utama';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/**
 * The card for the landing page. Same promise, same paper doll and same
 * doodles as the hero, rebuilt for a 1200x630 crop that still has to read as a
 * ~400px wide thumbnail in a WhatsApp thread.
 *
 * No route params, so Next renders this once at build time and serves it as a
 * static file. The font download happens during the build, not per share.
 */
export default async function Image() {
  // A generic hero, since nobody has told us whose book this is yet. Dressed
  // up rather than left in DEFAULT_CHILD's plain tee, so the card advertises
  // that the character is customisable.
  const child = {
    ...DEFAULT_CHILD,
    hairStyle: 'kuncir',
    outfit: 'jubah',
    outfitColor: 'merah-muda',
    accessory: 'pita',
  };

  const DOLL = 260;
  const [kit, doll] = await Promise.all([crayonKit(), dollUri(child, DOLL)]);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: NUNITO }}>
        <WaxBackground />

        {/* doodles sit in the gutters, never under the type */}
        <img src={kit.cloud} width={DOODLE.cloud.w} height={DOODLE.cloud.h}
          style={{ position: 'absolute', top: 44, left: 470 }} />
        <img src={kit.rainbow} width={DOODLE.rainbow.w} height={DOODLE.rainbow.h}
          style={{ position: 'absolute', top: 30, right: 54 }} />
        <img src={kit.star} width={DOODLE.star.w} height={DOODLE.star.h}
          style={{ position: 'absolute', bottom: 34, left: 30 }} />
        <img src={kit.starSmall} width={DOODLE.starSmall.w} height={DOODLE.starSmall.h}
          style={{ position: 'absolute', top: 128, right: 340 }} />
        <img src={kit.squiggle} width={DOODLE.squiggle.w} height={DOODLE.squiggle.h}
          style={{ position: 'absolute', bottom: 38, right: 62 }} />

        {/* ---- copy ---- */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 700, padding: '0 0 0 66px' }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '9px 20px',
              borderRadius: 999,
              border: `3px solid ${C.ink}`,
              backgroundColor: C.butter,
              fontSize: 21,
              fontWeight: 700,
              color: C.ink,
            }}
          >
            dibuat khusus untuk si kecil
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 26,
              fontFamily: FREDOKA,
              fontSize: 64,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: C.ink,
            }}
          >
            <div style={{ display: 'flex' }}>Buku cerita dengan</div>
            <div style={{ display: 'flex' }}>
              {/* the scribble is absolutely placed so it can overhang the
                  baseline the way a dragged crayon would */}
              <div style={{ display: 'flex', position: 'relative' }}>
                si kecil
                <img src={kit.underline} width={DOODLE.underline.w} height={DOODLE.underline.h}
                  style={{ position: 'absolute', left: -4, bottom: -16 }} />
              </div>
              <div style={{ display: 'flex' }}>&nbsp;sebagai</div>
            </div>
            <div style={{ display: 'flex' }}>tokoh utama</div>
          </div>

          <div style={{ display: 'flex', marginTop: 32, fontSize: 24, lineHeight: 1.5, color: C.inkSoft, maxWidth: 560 }}>
            Cukup tulis nama, usia, dan hal yang paling ia sukai. Tidak perlu foto.
          </div>

          <div style={{ display: 'flex', marginTop: 40 }}>
            <Wordmark mark={kit.mark} />
          </div>
        </div>

        {/* ---- the paper doll, on a tilted card ---- */}
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              display: 'flex',
              padding: '28px 44px',
              backgroundColor: C.paper,
              border: `4px solid ${C.ink}`,
              borderRadius: 34,
              transform: 'rotate(-3deg)',
              boxShadow: `0 14px 0 -2px ${C.ink}22`,
            }}
          >
            <img src={doll} width={DOLL} height={dollHeight(DOLL)} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
