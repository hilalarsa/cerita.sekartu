/**
 * Global SVG filter definitions. These live once in the document and are
 * referenced from CSS (`filter: url(#crayonWobble)`) and from the doodle
 * components below.
 *
 * crayonWobble, pushes every pixel around by fractal noise, so a perfectly
 *                 straight border stops being perfectly straight. This is the
 *                 single biggest "hand drawn, not vector" tell.
 * crayonEdge, same idea but coarser + a slight blur, for thick strokes
 *                 that should look like wax dragged over paper tooth.
 */
export default function CrayonDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    >
      <defs>
        <filter id="crayonWobble" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>

        <filter id="crayonEdge" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.028 0.06" numOctaves="5" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.4" />
        </filter>

        {/* waxy speckle: eats little holes out of a fill so it never looks flat */}
        <filter id="crayonGrain" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="5" result="g" />
          <feColorMatrix in="g" type="saturate" values="0" result="gm" />
          <feComposite in="SourceGraphic" in2="gm" operator="arithmetic" k1="0" k2="1" k3="-0.16" k4="0.06" />
        </filter>
      </defs>
    </svg>
  );
}

/** Scribbled underline used behind a highlighted word in the headline. */
export function CrayonUnderline({ color = 'var(--butter-deep)' }) {
  return (
    <svg viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">
      <g filter="url(#crayonEdge)" fill="none" stroke={color} strokeLinecap="round">
        <path d="M6 20 C 70 8, 150 26, 294 12" strokeWidth="13" opacity="0.85" />
        <path d="M14 27 C 90 18, 170 31, 286 21" strokeWidth="7" opacity="0.55" />
      </g>
    </svg>
  );
}

/** A loose crayon circle, for numbers and badges. */
export function CrayonRing({ color = 'var(--mint-deep)', size = 60 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <g filter="url(#crayonEdge)" fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round">
        <path d="M30 5 C 48 5, 56 18, 55 31 C 54 46, 42 56, 29 55 C 14 54, 5 43, 5 29 C 5 15, 15 5, 31 6" />
      </g>
    </svg>
  );
}

/* ---- decorative doodles scattered around the hero ---- */

export function DoodleStar({ color = 'var(--butter-deep)', size = 54 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path
        d="M30 6 L36 23 L54 24 L40 35 L45 53 L30 43 L15 53 L20 35 L6 24 L24 23 Z"
        fill={color}
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
        filter="url(#crayonWobble)"
      />
    </svg>
  );
}

export function DoodleCloud({ color = 'var(--sky)', size = 96 }) {
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 100 62" aria-hidden="true">
      <path
        d="M22 52 C 8 52, 6 34, 20 32 C 18 14, 44 8, 52 22 C 64 12, 84 20, 82 34 C 95 36, 94 52, 80 52 Z"
        fill={color}
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
        filter="url(#crayonWobble)"
      />
    </svg>
  );
}

export function DoodleSquiggle({ color = 'var(--blush-deep)', size = 120 }) {
  return (
    <svg width={size} height={size * 0.34} viewBox="0 0 120 40" aria-hidden="true">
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
}

export function DoodleRainbow({ size = 110 }) {
  const arcs = [
    ['var(--blush)', 0],
    ['var(--butter)', 11],
    ['var(--mint)', 22],
    ['var(--sky)', 33],
  ];
  return (
    <svg width={size} height={size * 0.55} viewBox="0 0 110 60" aria-hidden="true">
      <g filter="url(#crayonEdge)" fill="none" strokeWidth="9" strokeLinecap="round">
        {arcs.map(([c, o]) => (
          <path key={o} d={`M${8 + o} 56 A ${47 - o} ${47 - o} 0 0 1 ${102 - o} 56`} stroke={c} />
        ))}
      </g>
    </svg>
  );
}
