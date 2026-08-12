import {
  SKIN_TONES, HAIR_COLORS, OUTFIT_COLORS, hex,
} from '@/lib/stories';

const INK = '#4A3854';

/**
 * Paper-doll character built entirely from the dress-up choices. No photo is
 * ever involved: this is the only likeness the product produces, and it is
 * assembled from costume options the parent picks.
 *
 * Drawn once at viewBox 200x270 and scaled by the caller.
 */
export default function Avatar({ child, size = 200, wobble = true }) {
  const skin = hex(SKIN_TONES, child.skin);
  const hair = hex(HAIR_COLORS, child.hairColor);
  const cloth = hex(OUTFIT_COLORS, child.outfitColor);
  const stroke = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round', strokeLinecap: 'round' };

  return (
    <svg
      viewBox="0 0 200 270"
      width={size}
      height={size * 1.35}
      role="img"
      aria-label={`Karakter ${child.name || 'si kecil'}`}
      style={{ display: 'block', maxWidth: '100%' }}
    >
      <g filter={wobble ? 'url(#crayonWobble)' : undefined}>
        {/* legs behind the body */}
        <path d="M78 196 L74 244" {...stroke} fill="none" strokeWidth={13} />
        <path d="M122 196 L126 244" {...stroke} fill="none" strokeWidth={13} />
        <path d="M78 196 L74 244" stroke={skin} strokeWidth={8} strokeLinecap="round" fill="none" />
        <path d="M122 196 L126 244" stroke={skin} strokeWidth={8} strokeLinecap="round" fill="none" />
        <ellipse cx="70" cy="250" rx="16" ry="9" fill={INK} />
        <ellipse cx="130" cy="250" rx="16" ry="9" fill={INK} />

        {/* long hair sits behind the shoulders */}
        {child.hairStyle === 'panjang' && (
          <path d="M60 80 C 52 130, 56 170, 62 186 L138 186 C 144 170, 148 130, 140 80 Z" fill={hair} {...stroke} />
        )}
        {child.hairStyle === 'jilbab' && (
          <path d="M56 76 C 46 130, 52 168, 60 190 L140 190 C 148 168, 154 130, 144 76 Z" fill={hair} {...stroke} />
        )}
        {child.outfit === 'jubah' && (
          <path d="M62 128 C 40 168, 44 200, 52 214 L148 214 C 156 200, 160 168, 138 128 Z" fill="#F26D95" {...stroke} />
        )}

        <Body outfit={child.outfit} cloth={cloth} skin={skin} stroke={stroke} />

        {/* head */}
        <circle cx="100" cy="80" r="44" fill={skin} {...stroke} />
        <Hair style={child.hairStyle} hair={hair} stroke={stroke} />

        {/* face */}
        <circle cx="85" cy="80" r="5" fill={INK} />
        <circle cx="115" cy="80" r="5" fill={INK} />
        <path d="M88 96 Q 100 106, 112 96" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        <circle cx="70" cy="93" r="7" fill="#FF9CBB" opacity="0.55" />
        <circle cx="130" cy="93" r="7" fill="#FF9CBB" opacity="0.55" />

        <Accessory kind={child.accessory} stroke={stroke} />
      </g>
    </svg>
  );
}

function Body({ outfit, cloth, skin, stroke }) {
  const arms = (
    <>
      <path d="M66 140 L44 176" stroke={stroke.stroke} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M134 140 L156 176" stroke={stroke.stroke} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M66 140 L44 176" stroke={skin} strokeWidth={8} strokeLinecap="round" fill="none" />
      <path d="M134 140 L156 176" stroke={skin} strokeWidth={8} strokeLinecap="round" fill="none" />
      <circle cx="43" cy="180" r="9" fill={skin} {...stroke} />
      <circle cx="157" cy="180" r="9" fill={skin} {...stroke} />
    </>
  );

  const shapes = {
    kaos: <path d="M68 126 L132 126 L138 196 L62 196 Z" fill={cloth} {...stroke} />,
    dress: <path d="M70 126 L130 126 L152 202 L48 202 Z" fill={cloth} {...stroke} />,
    jaket: (
      <>
        <path d="M68 126 L132 126 L138 196 L62 196 Z" fill="#FFFBF2" {...stroke} />
        <path d="M68 126 L92 126 L88 196 L62 196 Z" fill={cloth} {...stroke} />
        <path d="M132 126 L108 126 L112 196 L138 196 Z" fill={cloth} {...stroke} />
      </>
    ),
    piyama: (
      <>
        <path d="M68 126 L132 126 L138 196 L62 196 Z" fill={cloth} {...stroke} />
        {[146, 162, 178].map((y) => (
          <path key={y} d={`M${64 + (y - 140) * 0.08} ${y} L${136 - (y - 140) * 0.08} ${y}`}
            stroke="#FFFBF2" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        ))}
      </>
    ),
    jubah: (
      <>
        <path d="M68 126 L132 126 L138 196 L62 196 Z" fill={cloth} {...stroke} />
        <path d="M100 144 L106 158 L121 159 L109 168 L113 183 L100 174 L87 183 L91 168 L79 159 L94 158 Z"
          fill="#FFD764" {...stroke} strokeWidth={2.5} />
      </>
    ),
    hujan: (
      <>
        <path d="M64 124 L136 124 L144 200 L56 200 Z" fill={cloth} {...stroke} />
        <path d="M100 124 L100 200" stroke="#FFFBF2" strokeWidth={4} />
        {[142, 164, 186].map((y) => <circle key={y} cx="100" cy={y} r="4" fill="#FFFBF2" />)}
      </>
    ),
  };

  return (
    <>
      {arms}
      {shapes[outfit] || shapes.kaos}
    </>
  );
}

function Hair({ style, hair, stroke }) {
  switch (style) {
    case 'cepak':
      return <path d="M58 68 C 62 40, 138 40, 142 68 C 130 56, 70 56, 58 68 Z" fill={hair} {...stroke} />;
    case 'keriting':
      return (
        <g fill={hair} {...stroke}>
          <circle cx="66" cy="60" r="18" />
          <circle cx="90" cy="46" r="20" />
          <circle cx="115" cy="46" r="20" />
          <circle cx="136" cy="62" r="17" />
        </g>
      );
    case 'kuncir':
      return (
        <g fill={hair} {...stroke}>
          <path d="M56 74 C 58 36, 142 36, 144 74 C 132 54, 68 54, 56 74 Z" />
          <circle cx="48" cy="92" r="17" />
          <circle cx="152" cy="92" r="17" />
        </g>
      );
    case 'panjang':
      return <path d="M56 76 C 58 34, 142 34, 144 76 C 130 56, 70 56, 56 76 Z" fill={hair} {...stroke} />;
    case 'jilbab':
      // the wrap already covers the head; this is just the face opening edge
      return <path d="M56 78 C 56 34, 144 34, 144 78 C 144 58, 128 46, 100 46 C 72 46, 56 58, 56 78 Z" fill={hair} {...stroke} />;
    default: // pendek
      return <path d="M56 76 C 58 34, 142 34, 144 76 C 138 52, 116 44, 100 52 C 82 44, 62 52, 56 76 Z" fill={hair} {...stroke} />;
  }
}

function Accessory({ kind, stroke }) {
  switch (kind) {
    case 'kacamata':
      return (
        <g fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round">
          <circle cx="85" cy="80" r="15" />
          <circle cx="115" cy="80" r="15" />
          <path d="M100 80 L100 80" />
          <path d="M70 76 L58 72" />
          <path d="M130 76 L142 72" />
        </g>
      );
    case 'topi':
      return (
        <g fill="#F26D95" {...stroke}>
          <path d="M52 52 C 60 20, 140 20, 148 52 Z" />
          <path d="M44 52 L156 52 L156 60 L44 60 Z" />
        </g>
      );
    case 'pita':
      return (
        <g fill="#FF9CBB" {...stroke}>
          <path d="M148 44 L170 32 L170 58 Z" />
          <path d="M148 44 L128 30 L128 56 Z" />
          <circle cx="148" cy="44" r="7" />
        </g>
      );
    case 'selendang':
      return (
        <g fill="#8ADFB4" {...stroke}>
          <path d="M70 122 C 86 136, 114 136, 130 122 L134 134 C 114 150, 86 150, 66 134 Z" />
        </g>
      );
    default:
      return null;
  }
}
