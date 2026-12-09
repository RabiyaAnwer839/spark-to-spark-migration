import { Sparkle } from '@/components/Creatures';

/** The studio's little drawing: a desk with paper, crayons, paint pots and a creature. */
export function StudioScene({ reduced }: { reduced: boolean }) {
  const sway = reduced ? '' : 'anim-sway';
  const bob = reduced ? '' : 'anim-bob';
  const breathe = reduced ? '' : 'anim-breathe';
  const twinkle = reduced ? '' : 'anim-twinkle';
  const fillBox = { transformBox: 'fill-box', transformOrigin: '50% 100%' } as const;

  return (
    <div className="flex items-end justify-center gap-3 mb-2" aria-hidden="true">
      <Sparkle className={`w-5 h-5 text-sun-400 mb-24 ${twinkle}`} />

      <svg viewBox="0 0 340 220" className="w-56 sm:w-72" role="presentation">
        {/* hanging lamp */}
        <path d="M96 0 V22" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
        <path d="M78 40 Q96 14 114 40 Z" fill="#DD8C5E" stroke="#4E483C" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="96" cy="46" r="9" fill="#F5D06F" className={twinkle} />

        {/* paper stack */}
        <g className={sway} style={fillBox}>
          <rect x="34" y="132" width="58" height="10" rx="3" fill="#E7A99C" stroke="#4E483C" strokeWidth="2.5" transform="rotate(-4 63 137)" />
          <rect x="38" y="124" width="58" height="10" rx="3" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2.5" transform="rotate(2 67 129)" />
        </g>

        {/* the sheet being drawn on */}
        <g transform="rotate(-3 118 128)">
          <rect x="66" y="104" width="104" height="50" rx="6" fill="#FDFAF4" stroke="#4E483C" strokeWidth="3" />
          <circle cx="92" cy="122" r="9" fill="#F5D06F" />
          <path d="M74 146 Q96 128 116 140 Q136 150 160 132" stroke="#84AC7C" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>

        {/* crayon cup */}
        <g className={sway} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <rect x="188" y="96" width="9" height="34" rx="4" fill="#C96F42" stroke="#4E483C" strokeWidth="2.5" transform="rotate(-12 192 113)" />
          <rect x="203" y="92" width="9" height="38" rx="4" fill="#5E8C58" stroke="#4E483C" strokeWidth="2.5" />
          <rect x="217" y="96" width="9" height="34" rx="4" fill="#568E99" stroke="#4E483C" strokeWidth="2.5" transform="rotate(12 221 113)" />
          <path d="M182 116 H236 L230 150 H188 Z" fill="#79B0B8" stroke="#4E483C" strokeWidth="3" strokeLinejoin="round" />
        </g>

        {/* paint pots */}
        <g className={bob} style={fillBox}>
          <rect x="250" y="122" width="26" height="28" rx="6" fill="#D88071" stroke="#4E483C" strokeWidth="3" />
          <path d="M258 122 V100" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="258" cy="96" r="5" fill="#EFB63E" stroke="#4E483C" strokeWidth="2.5" />
          <rect x="282" y="130" width="22" height="20" rx="5" fill="#AECCA9" stroke="#4E483C" strokeWidth="3" />
          <path d="M292 130 V112" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="292" cy="108" r="5" fill="#E7A99C" stroke="#4E483C" strokeWidth="2.5" />
        </g>

        {/* the creature, sitting behind the desk */}
        <g className={breathe} style={fillBox}>
          <ellipse cx="152" cy="86" rx="30" ry="27" fill="#DD8C5E" stroke="#4E483C" strokeWidth="3" />
          <path d="M136 64 Q132 50 142 52" stroke="#4E483C" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M168 64 Q172 50 162 52" stroke="#4E483C" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="143" cy="84" r="4" fill="#2E2A22" />
          <circle cx="161" cy="84" r="4" fill="#2E2A22" />
          <path d="M145 95 Q152 102 159 95" stroke="#2E2A22" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="134" cy="92" r="5" fill="#E7A99C" />
          <circle cx="170" cy="92" r="5" fill="#E7A99C" />
        </g>

        {/* the desk */}
        <rect x="18" y="150" width="304" height="15" rx="7" fill="#E3D2B2" stroke="#4E483C" strokeWidth="3" />
        <rect x="44" y="164" width="15" height="48" rx="7" fill="#C9AE85" stroke="#4E483C" strokeWidth="3" />
        <rect x="280" y="164" width="15" height="48" rx="7" fill="#C9AE85" stroke="#4E483C" strokeWidth="3" />
      </svg>

      <Sparkle className={`w-4 h-4 text-terra-400 mb-28 ${twinkle}`} />
    </div>
  );
}
