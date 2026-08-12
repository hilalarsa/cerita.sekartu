import { ImageResponse } from 'next/og';
import { books } from '@/lib/mongodb';
import { DEFAULT_CHILD } from '@/lib/stories';
import {
  OG_SIZE, OG_CONTENT_TYPE, C, ogFonts, FREDOKA, NUNITO, GAEGU,
  WaxBackground, Wordmark, crayonKit, dollUri, dollHeight, DOODLE,
} from '@/lib/og';

export const alt = 'Buku cerita dari cerita.sekartu';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/**
 * The card for a generated book, which is the link people actually share:
 * a parent sends the book to family, not the landing page. So it leads with
 * the child's own character and the book's own title rather than the product
 * pitch, and the recipient sees who the book is for before they open it.
 *
 * Rendered per request because books live in Mongo and have no build-time
 * list. The doodles and fonts are memoised in lib/og.js, so the only real work
 * here is the query and drawing one paper doll.
 */

async function getBook(slug) {
  try {
    const col = await books();
    return await col.findOne(
      { slug },
      { projection: { _id: 0, title: 1, dedication: 1, presetTitle: 1, child: 1, pages: 1 } },
    );
  } catch {
    return null;
  }
}

/**
 * Titles are model-written and run from about 12 to 60 characters. Stepping
 * the size down keeps a long title on three lines instead of pushing the
 * dedication and the wordmark off the bottom of the card.
 */
function titleSize(title) {
  if (title.length <= 22) return 66;
  if (title.length <= 34) return 56;
  if (title.length <= 48) return 47;
  return 40;
}

const clamp = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export default async function Image({ params }) {
  const { slug } = await params;
  const book = await getBook(slug);

  // A missing book still gets a card. A share that 404s is bad enough without
  // also rendering as a broken image in the thread.
  const title = book?.title ?? 'Buku cerita untuk si kecil';
  const child = book?.child ?? DEFAULT_CHILD;
  const name = child.name?.trim() || 'si kecil';
  const dedication = clamp(book?.dedication ?? '', 96);
  // omitted entirely on the fallback, where the wordmark below already says it
  const meta = book ? `${book.pages.length} halaman · dari cerita “${book.presetTitle}”` : null;

  const DOLL = 268;
  const [kit, doll] = await Promise.all([crayonKit(), dollUri(child, DOLL)]);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: NUNITO }}>
        {/* the book page's own wash order, so the card and the page it links
            to open with the same colours */}
        <WaxBackground w1={C.butter} w2={C.blush} w3={C.sky} w4={C.mint} />

        <img src={kit.rainbow} width={DOODLE.rainbow.w} height={DOODLE.rainbow.h}
          style={{ position: 'absolute', top: 32, right: 58 }} />
        <img src={kit.cloud} width={DOODLE.cloud.w} height={DOODLE.cloud.h}
          style={{ position: 'absolute', top: 40, left: 486 }} />
        <img src={kit.starSmall} width={DOODLE.starSmall.w} height={DOODLE.starSmall.h}
          style={{ position: 'absolute', top: 150, right: 348 }} />
        <img src={kit.star} width={DOODLE.star.w} height={DOODLE.star.h}
          style={{ position: 'absolute', bottom: 34, left: 30 }} />
        <img src={kit.squiggle} width={DOODLE.squiggle.w} height={DOODLE.squiggle.h}
          style={{ position: 'absolute', bottom: 36, right: 64 }} />

        {/* ---- the book ---- */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 716, padding: '0 0 0 66px' }}>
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
            buku untuk {clamp(name, 26)}
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 24,
              fontFamily: FREDOKA,
              fontSize: titleSize(title),
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: C.ink,
              maxWidth: 600,
            }}
          >
            {title}
          </div>

          {dedication ? (
            <div style={{ display: 'flex', marginTop: 22, fontFamily: GAEGU, fontSize: 30, lineHeight: 1.35, color: C.inkSoft, maxWidth: 580 }}>
              {dedication}
            </div>
          ) : null}

          {meta ? (
            <div style={{ display: 'flex', marginTop: 18, fontSize: 20, color: C.inkSoft }}>{meta}</div>
          ) : null}

          <div style={{ display: 'flex', marginTop: 34 }}>
            <Wordmark mark={kit.mark} scale={0.85} />
          </div>
        </div>

        {/* ---- the child's own character ---- */}
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              display: 'flex',
              padding: '26px 40px',
              backgroundColor: C.paper,
              border: `4px solid ${C.ink}`,
              borderRadius: 34,
              transform: 'rotate(3deg)',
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
