import Avatar from '@/components/Avatar';

/**
 * Shared pieces for the Open Graph cards.
 *
 * next/og is satori (JSX -> SVG) followed by resvg (SVG -> PNG), and the split
 * between those two decides how everything here is built.
 *
 * Satori lays out the card: flexbox, text, web fonts. It is not a browser, and
 * three things the site leans on do not exist in it, so nothing below relies
 * on them:
 *   - CSS custom properties. `var(--blush)` never resolves, so every colour
 *     here is a literal that must be kept in step with globals.css.
 *   - `mask-image` / `mix-blend-mode`, which is how `.wax` chews its edges.
 *   - the `inset` shorthand, which silently leaves a box at zero size.
 *
 * Satori also refuses to render an `<svg>` that contains a function component
 * anywhere inside it. It drops the whole subtree without warning. Avatar is
 * built that way, so every drawing on these cards is instead serialised to an
 * SVG string and passed to resvg as an `<img>`. resvg is a full SVG renderer,
 * which is why the real `crayonWobble` filter survives the trip and the cards
 * keep the hand-drawn texture rather than a flat imitation of it.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

/** Mirror of the `:root` crayon box in globals.css. */
export const C = {
  paper: '#FFFBF2',
  paperWarm: '#FFF4E3',
  peach: '#FFC2A0',
  blush: '#FFB0C8',
  blushDeep: '#F58AA9',
  butter: '#FFE08A',
  butterDeep: '#FFC94D',
  mint: '#A6E7C6',
  mintDeep: '#6FD3A4',
  sky: '#9FD6F5',
  skyDeep: '#66B9E8',
  lilac: '#C9B6F2',
  ink: '#4A3854',
  inkSoft: '#6E5C79',
};

/* ---------------------------------------------------------------- fonts --
   Google Fonts hands modern user agents woff2, which satori cannot parse.
   The ancient UA string is what makes the API fall back to a plain ttf.   */

const LEGACY_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_6_8) AppleWebKit/534.30 (KHTML, like Gecko) Version/5.1 Safari/534.30';

async function fetchFont(family, weight) {
  const api = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`;
  const css = await fetch(api, { headers: { 'User-Agent': LEGACY_UA } }).then((r) => r.text());
  // Families with several subsets return one @font-face per subset, each after
  // a /* subset */ comment. Gaegu ships Korean first, and picking that block
  // would yield a file with no Latin glyphs at all.
  const latin = css.split('/* latin */')[1];
  const url = (latin ?? css).match(/src:\s*url\(([^)]+)\)/)?.[1];
  if (!url) throw new Error(`no font file in Google Fonts response for ${family} ${weight}`);
  const data = await fetch(url).then((r) => r.arrayBuffer());
  return { name: family, weight, style: 'normal', data };
}

let fontsPromise;

/**
 * Fredoka carries the headline, Nunito the body and Gaegu the handwriting,
 * matching the three families loaded in layout.js.
 *
 * Memoised at module scope so the book cards, which are per-slug and cannot be
 * pre-rendered, pay the download once per server process rather than once per
 * share. On failure the cards still render in satori's built-in font, so a
 * Google Fonts outage degrades the type instead of breaking the image.
 */
export function ogFonts() {
  fontsPromise ??= Promise.all([
    fetchFont('Fredoka', 600),
    fetchFont('Nunito', 700),
    fetchFont('Nunito', 400),
    fetchFont('Gaegu', 700),
  ]).catch(() => []);
  return fontsPromise;
}

export const FREDOKA = 'Fredoka, sans-serif';
export const NUNITO = 'Nunito, sans-serif';
export const GAEGU = 'Gaegu, cursive';

/* ------------------------------------------------------- svg serialising --

   The filter defs live in the document once on the site (CrayonDefs). Each
   embedded image here is a standalone SVG, so it has to carry its own copy.
   Ids are scoped to their own document, so there is no collision between the
   half-dozen images on a card.                                            */

const CRAYON_DEFS =
  '<defs>' +
  '<filter id="crayonWobble" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">' +
  '<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="3" result="n"/>' +
  '<feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>' +
  '</filter>' +
  '<filter id="crayonEdge" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">' +
  '<feTurbulence type="fractalNoise" baseFrequency="0.028 0.06" numOctaves="5" seed="11" result="n"/>' +
  '<feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
  '<feGaussianBlur in="d" stdDeviation="0.4"/>' +
  '</filter>' +
  '</defs>';

/**
 * Render an SVG-rooted element to a data URI that resvg can rasterise.
 *
 * react-dom/server has to be imported dynamically: a static import trips Next's
 * App Router guard against pulling the server renderer into a route.
 */
export async function crayonUri(element) {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const svg = renderToStaticMarkup(element)
    .replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(/(<svg[^>]*>)/, `$1${CRAYON_DEFS}`);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/* ------------------------------------------------------------ background --
   `.wax` masks four radial washes with fractal noise. Without masks the same
   four washes, kept faint and wide, still read as pastel crayon coverage
   rather than as a gradient, because no two of them share an axis.        */

const rgba = (hex, a) =>
  `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${a})`;

export function WaxBackground({ w1 = C.blush, w2 = C.butter, w3 = C.mint, w4 = C.sky }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: OG_SIZE.width,
        height: OG_SIZE.height,
        display: 'flex',
        backgroundColor: C.paper,
        // rgba() rather than 8-digit hex, which satori's gradient parser
        // does not reliably accept
        backgroundImage: [
          `radial-gradient(46% 52% at 6% 12%, ${rgba(w1, 0.85)} 0%, ${rgba(w1, 0)} 70%)`,
          `radial-gradient(50% 46% at 94% 6%, ${rgba(w2, 0.85)} 0%, ${rgba(w2, 0)} 72%)`,
          `radial-gradient(52% 52% at 90% 94%, ${rgba(w3, 0.8)} 0%, ${rgba(w3, 0)} 70%)`,
          `radial-gradient(44% 50% at 8% 98%, ${rgba(w4, 0.8)} 0%, ${rgba(w4, 0)} 72%)`,
        ].join(', '),
      }}
    />
  );
}

/* ---------------------------------------------------------------- doodles --
   Copies of the CrayonDefs shapes with the colours inlined, since var() does
   not resolve inside a standalone SVG document. The filters are kept: these go
   through resvg, which honours them.                                       */

const Star = ({ color, size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <path
      d="M30 6 L36 23 L54 24 L40 35 L45 53 L30 43 L15 53 L20 35 L6 24 L24 23 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth="3"
      strokeLinejoin="round"
      filter="url(#crayonWobble)"
    />
  </svg>
);

const Cloud = ({ color, size }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62">
    <path
      d="M22 52 C 8 52, 6 34, 20 32 C 18 14, 44 8, 52 22 C 64 12, 84 20, 82 34 C 95 36, 94 52, 80 52 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth="3"
      strokeLinejoin="round"
      filter="url(#crayonWobble)"
    />
  </svg>
);

const Squiggle = ({ color, size }) => (
  <svg width={size} height={size * 0.34} viewBox="0 0 120 40">
    <path
      d="M4 26 C 18 4, 32 44, 46 22 C 60 2, 74 40, 88 20 C 100 4, 110 26, 116 18"
      fill="none"
      stroke={color}
      strokeWidth="6"
      strokeLinecap="round"
      filter="url(#crayonEdge)"
    />
  </svg>
);

const Rainbow = ({ size }) => {
  const arcs = [[C.blush, 0], [C.butter, 11], [C.mint, 22], [C.sky, 33]];
  return (
    <svg width={size} height={size * 0.55} viewBox="0 0 110 60">
      <g filter="url(#crayonEdge)" fill="none" strokeWidth="9" strokeLinecap="round">
        {arcs.map(([c, o]) => (
          <path key={o} d={`M${8 + o} 56 A ${47 - o} ${47 - o} 0 0 1 ${102 - o} 56`} stroke={c} />
        ))}
      </g>
    </svg>
  );
};

/** Two passes at different weights, which is what stops it reading as a rule. */
const Underline = ({ color, width }) => (
  <svg width={width} height={width * 0.113} viewBox="0 0 300 34">
    <g filter="url(#crayonEdge)" fill="none" stroke={color} strokeLinecap="round">
      <path d="M6 20 C 70 8, 150 26, 294 12" strokeWidth="13" opacity="0.85" />
      <path d="M14 27 C 90 18, 170 31, 286 21" strokeWidth="7" opacity="0.55" />
    </g>
  </svg>
);

/** The logo mark, redrawn from app/icon.svg at card scale. */
const BookMark = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill={C.butter} />
    <g filter="url(#crayonWobble)">
      <path d="M5 8h9c1.5 0 2 1 2 2v15c0-1-.7-2-2-2H5z" fill={C.blush} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M27 8h-9c-1.5 0-2 1-2 2v15c0-1 .7-2 2-2h9z" fill={C.mint} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  </svg>
);

/* -------------------------------------------------------------- the kit --
   Every doodle is identical on every card, so the whole set is built once per
   server process rather than per request. Only the paper doll varies.     */

export const DOODLE = {
  cloud: { w: 104, h: 64 },
  rainbow: { w: 128, h: 70 },
  star: { w: 44, h: 44 },
  starSmall: { w: 30, h: 30 },
  squiggle: { w: 150, h: 51 },
  underline: { w: 228, h: 26 },
  mark: { w: 44, h: 44 },
};

let kitPromise;

export function crayonKit() {
  kitPromise ??= (async () => {
    const [cloud, rainbow, star, starSmall, squiggle, underline, mark] = await Promise.all([
      crayonUri(<Cloud color={C.sky} size={DOODLE.cloud.w} />),
      crayonUri(<Rainbow size={DOODLE.rainbow.w} />),
      crayonUri(<Star color={C.butterDeep} size={DOODLE.star.w} />),
      crayonUri(<Star color={C.blushDeep} size={DOODLE.starSmall.w} />),
      crayonUri(<Squiggle color={C.mintDeep} size={DOODLE.squiggle.w} />),
      crayonUri(<Underline color={C.butterDeep} width={DOODLE.underline.w} />),
      crayonUri(<BookMark size={DOODLE.mark.w} />),
    ]);
    return { cloud, rainbow, star, starSmall, squiggle, underline, mark };
  })();
  return kitPromise;
}

/** The paper doll, serialised so satori will accept it. Varies per book. */
export function dollUri(child, size) {
  return crayonUri(<Avatar child={child} size={size} />);
}

export const dollHeight = (size) => Math.round(size * 1.35);

/** The wordmark that anchors the bottom-left of every card. */
export function Wordmark({ mark, scale = 1 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 * scale }}>
      <img src={mark} width={DOODLE.mark.w * scale} height={DOODLE.mark.h * scale} />
      <div style={{ fontFamily: FREDOKA, fontSize: 34 * scale, color: C.ink, letterSpacing: '-0.02em' }}>
        cerita.sekartu
      </div>
    </div>
  );
}
