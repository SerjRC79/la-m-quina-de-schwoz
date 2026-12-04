import React from 'react';

export type SchwozPose =
  | 'idle'
  | 'pulling'
  | 'celebrating'
  | 'grumbling'
  | 'beach'
  | 'bathrobe'
  | 'jacuzzi'
  | 'driving';

interface SchwozProps {
  pose?: SchwozPose;
  className?: string;
}

/**
 * Schwoz character faithfully crafted from Schwoz_74db370b.png:
 * Bald head with crown shine, large brown curly side puffs, rosy cheeks,
 * dark navy polka-floral shirt under beige belted jumpsuit, dark shoes.
 */
export const SchwozCharacter: React.FC<SchwozProps> = ({ pose = 'idle', className = '' }) => {
  const isGrumbling = pose === 'grumbling';
  const isCelebrating = pose === 'celebrating';
  const isBeach = pose === 'beach';
  const isDriving = pose === 'driving';
  const isBathrobe = pose === 'bathrobe';
  const isJacuzzi = pose === 'jacuzzi';

  const eyebrows = isGrumbling ? (
    <>
      <path d="M56 50 L74 58" stroke="#3b2214" strokeWidth="5" strokeLinecap="round" />
      <path d="M124 50 L106 58" stroke="#3b2214" strokeWidth="5" strokeLinecap="round" />
    </>
  ) : (
    <>
      <path d="M58 53 Q68 46 78 52" stroke="#3b2214" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M102 52 Q112 46 122 53" stroke="#3b2214" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </>
  );

  const eyes = isBeach || isDriving ? (
    <g>
      {/* Cool dark sunglasses */}
      <rect x="52" y="54" width="32" height="19" rx="6" fill="#0f172a" stroke="#facc15" strokeWidth="2.5" />
      <rect x="96" y="54" width="32" height="19" rx="6" fill="#0f172a" stroke="#facc15" strokeWidth="2.5" />
      <line x1="84" y1="61" x2="96" y2="61" stroke="#facc15" strokeWidth="3" />
      <line x1="58" y1="59" x2="68" y2="68" stroke="#ffffff" strokeWidth="2" opacity="0.45" />
      <line x1="102" y1="59" x2="112" y2="68" stroke="#ffffff" strokeWidth="2" opacity="0.45" />
    </g>
  ) : (
    <>
      <circle cx="68" cy="64" r="5.5" fill="#1c1917" />
      <circle cx="70" cy="62" r="2" fill="#ffffff" />
      <circle cx="112" cy="64" r="5.5" fill="#1c1917" />
      <circle cx="114" cy="62" r="2" fill="#ffffff" />
    </>
  );

  const mouth = isGrumbling ? (
    <path
      d="M70 89 Q90 77 110 89"
      stroke="#7c2d12"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
  ) : (
    <>
      <path d="M66 80 Q90 102 114 80 Z" fill="#7f1d1d" stroke="#7c2d12" strokeWidth="2.5" />
      <path d="M70 81 Q90 88 110 81 L107 87 Q90 92 73 87 Z" fill="#ffffff" />
      <path d="M78 92 Q90 99 102 92 Z" fill="#f87171" />
    </>
  );

  const headGroup = (
    <g>
      {/* Large brown curly side hair puffs matching reference */}
      <path
        d="M42 44 C18 34, 14 68, 22 92 C28 100, 44 98, 48 86 Z"
        fill="#3b2214"
        stroke="#24130a"
        strokeWidth="3"
      />
      <path
        d="M138 44 C162 34, 166 68, 158 92 C152 100, 136 98, 132 86 Z"
        fill="#3b2214"
        stroke="#24130a"
        strokeWidth="3"
      />
      {/* Ears */}
      <ellipse cx="44" cy="68" rx="7" ry="12" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
      <ellipse cx="136" cy="68" rx="7" ry="12" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
      {/* Bald head */}
      <ellipse cx="90" cy="64" rx="44" ry="40" fill="#f0c09d" stroke="#b07a56" strokeWidth="3" />
      {/* Shiny highlight on bald crown */}
      <ellipse cx="78" cy="34" rx="18" ry="7" fill="#ffffff" opacity="0.65" />
      {eyebrows}
      {eyes}
      {/* Rosy cheeks */}
      <ellipse cx="55" cy="76" rx="7" ry="4" fill="#f4978e" opacity="0.7" />
      <ellipse cx="125" cy="76" rx="7" ry="4" fill="#f4978e" opacity="0.7" />
      {/* Small U nose */}
      <path d="M85 67 Q90 77 95 67" stroke="#b07a56" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      {mouth}
    </g>
  );

  if (isJacuzzi) {
    return (
      <svg viewBox="0 0 180 135" className={className} aria-label="Schwoz en el jacuzzi">
        {/* Bare shoulders soaking */}
        <path d="M40 132 Q45 104 90 104 Q135 104 140 132 Z" fill="#f0c09d" stroke="#b07a56" strokeWidth="3" />
        <rect x="78" y="96" width="24" height="14" fill="#e5b08a" />
        {headGroup}
      </svg>
    );
  }

  if (isBeach) {
    return (
      <svg viewBox="0 0 180 230" className={className} aria-label="Schwoz en bañador tomando un cocktail">
        {/* Bare sun-tanned legs & feet */}
        <rect x="64" y="182" width="18" height="32" rx="8" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <rect x="98" y="182" width="18" height="32" rx="8" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <ellipse cx="70" cy="216" rx="13" ry="7" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <ellipse cx="110" cy="216" rx="13" ry="7" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />

        {/* Left arm relaxed behind head / resting */}
        <path d="M56 122 Q30 132 34 152" stroke="#f0c09d" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="34" cy="154" r="9.5" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />

        {/* Right arm raised holding tropical cocktail */}
        <path d="M124 122 Q152 126 156 108" stroke="#f0c09d" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="156" cy="108" r="9.5" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />

        {/* Tropical cocktail glass with umbrella, lime & straw */}
        <polygon points="142,76 170,76 156,99" fill="#fb7185" stroke="#ffffff" strokeWidth="2.5" />
        <polygon points="147,84 165,84 156,98" fill="#fbbf24" opacity="0.7" />
        <circle cx="169" cy="76" r="5" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
        <line x1="156" y1="99" x2="156" y2="112" stroke="#ffffff" strokeWidth="3" />
        <line x1="148" y1="112" x2="164" y2="112" stroke="#ffffff" strokeWidth="3" />
        <line x1="150" y1="76" x2="136" y2="60" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="159" y1="76" x2="168" y2="60" stroke="#ffffff" strokeWidth="2" />
        <path d="M157 62 Q168 49 179 62 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />

        {/* Bare torso */}
        <path
          d="M54 112 C52 104, 128 104, 126 112 L130 162 L50 162 Z"
          fill="#f0c09d"
          stroke="#b07a56"
          strokeWidth="3"
        />
        {/* Cute belly button */}
        <circle cx="90" cy="144" r="2.2" fill="#b07a56" />

        {/* Colorful tropical swim trunks (bañador) */}
        <path
          d="M49 156 L131 156 L134 190 L96 190 L90 176 L84 190 L46 190 Z"
          fill="#06b6d4"
          stroke="#0e7490"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Hibiscus & sunny stripes on swimsuit */}
        <rect x="49" y="156" width="82" height="8" fill="#facc15" stroke="#0e7490" strokeWidth="2" />
        <circle cx="66" cy="175" r="5.5" fill="#f472b6" />
        <circle cx="66" cy="175" r="2" fill="#fef08a" />
        <circle cx="114" cy="176" r="5.5" fill="#fb923c" />
        <circle cx="114" cy="176" r="2" fill="#fef08a" />
        <circle cx="88" cy="168" r="4" fill="#ffffff" opacity="0.8" />

        {/* Neck & Head with sunglasses */}
        <rect x="78" y="96" width="24" height="14" rx="5" fill="#e5b08a" />
        {headGroup}
      </svg>
    );
  }

  if (isBathrobe) {
    return (
      <svg viewBox="0 0 180 230" className={className} aria-label="Schwoz con albornoz rosa">
        {/* Legs */}
        <rect x="64" y="182" width="18" height="30" rx="6" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <rect x="98" y="182" width="18" height="30" rx="6" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        {/* Pink spa slippers */}
        <rect x="58" y="206" width="28" height="14" rx="7" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
        <rect x="94" y="206" width="28" height="14" rx="7" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
        {/* Fluffy Pink Bathrobe */}
        <path d="M52 108 L44 186 L136 186 L128 108 Z" fill="#f472b6" stroke="#be185d" strokeWidth="3.5" />
        <path d="M70 106 L90 144 L110 106" fill="#fbcfe8" stroke="#be185d" strokeWidth="3" />
        {/* Bathrobe sash belt */}
        <rect x="46" y="152" width="88" height="12" rx="4" fill="#ec4899" stroke="#be185d" strokeWidth="2.5" />
        <path d="M84 162 L76 182 M96 162 L104 182" stroke="#ec4899" strokeWidth="7" strokeLinecap="round" />
        {/* Arms */}
        <path d="M54 114 Q30 132 34 152" stroke="#f472b6" strokeWidth="18" strokeLinecap="round" fill="none" />
        <circle cx="34" cy="154" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <path d="M126 114 Q150 132 146 152" stroke="#f472b6" strokeWidth="18" strokeLinecap="round" fill="none" />
        <circle cx="146" cy="154" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <rect x="78" y="96" width="24" height="14" fill="#e5b08a" />
        {headGroup}
      </svg>
    );
  }

  // Standard outfit from Schwoz_74db370b.png
  let armsSvg: React.ReactNode;
  if (isCelebrating) {
    // Exact raised arms pose from attached image!
    armsSvg = (
      <>
        <path d="M54 126 Q24 102 22 68" stroke="#cfc3ae" strokeWidth="17" strokeLinecap="round" fill="none" />
        <circle cx="22" cy="74" r="9" fill="#1a2b4c" />
        <circle cx="22" cy="64" r="11" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />

        <path d="M126 126 Q156 102 158 68" stroke="#cfc3ae" strokeWidth="17" strokeLinecap="round" fill="none" />
        <circle cx="158" cy="74" r="9" fill="#1a2b4c" />
        <circle cx="158" cy="64" r="11" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
      </>
    );
  } else if (pose === 'pulling') {
    armsSvg = (
      <>
        <path d="M54 126 Q34 148 42 162" stroke="#cfc3ae" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="42" cy="162" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        {/* Right arm reaching out to pull lever */}
        <path d="M126 126 Q154 134 166 146" stroke="#cfc3ae" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="166" cy="146" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
      </>
    );
  } else if (isGrumbling) {
    armsSvg = (
      <>
        <path d="M54 126 Q32 146 56 154" stroke="#cfc3ae" strokeWidth="16" strokeLinecap="round" fill="none" />
        <path d="M126 126 Q148 146 124 154" stroke="#cfc3ae" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="62" cy="154" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
        <circle cx="118" cy="154" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
      </>
    );
  } else {
    // Idle friendly stance
    armsSvg = (
      <>
        <path d="M54 124 Q30 144 36 164" stroke="#cfc3ae" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="36" cy="160" r="8" fill="#1a2b4c" />
        <circle cx="36" cy="167" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />

        <path d="M126 124 Q152 132 158 118" stroke="#cfc3ae" strokeWidth="16" strokeLinecap="round" fill="none" />
        <circle cx="155" cy="120" r="8" fill="#1a2b4c" />
        <circle cx="160" cy="115" r="10" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.5" />
      </>
    );
  }

  return (
    <svg viewBox="0 0 180 230" className={className} aria-label="Schwoz">
      {/* Legs & Dark Shoes */}
      {!isDriving && (
        <>
          <rect x="62" y="180" width="22" height="32" fill="#cfc3ae" stroke="#7d6f5b" strokeWidth="3" />
          <rect x="96" y="180" width="22" height="32" fill="#cfc3ae" stroke="#7d6f5b" strokeWidth="3" />
          <rect x="54" y="206" width="32" height="16" rx="8" fill="#1c2a3a" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="94" y="206" width="32" height="16" rx="8" fill="#1c2a3a" stroke="#0f172a" strokeWidth="2.5" />
        </>
      )}

      {/* Arms behind/at coat */}
      {armsSvg}

      {/* Beige jumpsuit / lab coat matching Schwoz_74db370b.png */}
      <path d="M52 110 L46 184 L134 184 L128 110 Z" fill="#cfc3ae" stroke="#7d6f5b" strokeWidth="3.2" />

      {/* Navy floral shirt V-neck */}
      <polygon points="70,108 110,108 90,146" fill="#1a2b4c" />
      <circle cx="82" cy="120" r="4" fill="#f472b6" />
      <circle cx="99" cy="119" r="3.8" fill="#60a5fa" />
      <circle cx="90" cy="131" r="4.2" fill="#facc15" />
      <circle cx="84" cy="138" r="2.6" fill="#fb7185" />

      {/* Beige lapels */}
      <polygon points="70,108 82,135 61,130" fill="#ddd3c2" stroke="#7d6f5b" strokeWidth="2.5" />
      <polygon points="110,108 98,135 119,130" fill="#ddd3c2" stroke="#7d6f5b" strokeWidth="2.5" />

      {/* Belt & Silver Buckle */}
      <rect x="47" y="158" width="86" height="13" fill="#b8aa93" stroke="#7d6f5b" strokeWidth="2.5" />
      <rect x="78" y="154" width="24" height="21" rx="4" fill="#dde5ef" stroke="#475569" strokeWidth="3" />

      {/* Neck */}
      <rect x="78" y="96" width="24" height="14" rx="5" fill="#e5b08a" />

      {headGroup}
    </svg>
  );
};

interface HeroProps {
  surprised?: boolean;
  className?: string;
}

/**
 * Capitán Man faithfully crafted from Capita_n_Man_a36bd635.png:
 * Blue mask with yellow border, blue suit with yellow-trimmed red V chest yoke,
 * round red-white-blue chest emblem, dark belt with gray buckle, red thigh straps.
 */
export const CapitanManCharacter: React.FC<HeroProps> = ({ surprised = false, className = '' }) => (
  <svg viewBox="0 0 180 235" className={className} aria-label="Capitán Man">
    {/* Legs */}
    <rect x="60" y="168" width="24" height="44" fill="#1452eb" stroke="#0c2d8a" strokeWidth="2.5" />
    <rect x="96" y="168" width="24" height="44" fill="#1452eb" stroke="#0c2d8a" strokeWidth="2.5" />
    {/* Red diagonal thigh straps */}
    <polygon points="59,176 85,184 85,192 59,184" fill="#dc2626" />
    <polygon points="121,176 95,184 95,192 121,184" fill="#dc2626" />
    {/* Black boots with red panels */}
    <rect x="54" y="206" width="32" height="20" rx="7" fill="#0f172a" />
    <rect x="63" y="210" width="14" height="12" rx="2" fill="#dc2626" />
    <rect x="94" y="206" width="32" height="20" rx="7" fill="#0f172a" />
    <rect x="103" y="210" width="14" height="12" rx="2" fill="#dc2626" />

    {/* Arms & dark gloves */}
    <path d="M52 110 L24 138" stroke="#1452eb" strokeWidth="18" strokeLinecap="round" />
    <circle cx="22" cy="140" r="11" fill="#0f172a" />
    <path d="M128 110 L156 138" stroke="#1452eb" strokeWidth="18" strokeLinecap="round" />
    <circle cx="158" cy="140" r="11" fill="#0f172a" />

    {/* Blue suit torso */}
    <path d="M50 100 L44 172 L136 172 L130 100 Z" fill="#1452eb" stroke="#0c2d8a" strokeWidth="3" />
    {/* Red V-yoke bordered in yellow */}
    <polygon points="48,100 132,100 90,144" fill="#dc2626" stroke="#facc15" strokeWidth="4" strokeLinejoin="round" />
    {/* Round red-white-blue emblem on left chest */}
    <circle cx="111" cy="118" r="11" fill="#ffffff" />
    <circle cx="111" cy="118" r="8" fill="#38bdf8" />
    <circle cx="111" cy="118" r="4.5" fill="#dc2626" />

    {/* Belt & square buckle */}
    <rect x="44" y="150" width="92" height="16" fill="#0f172a" />
    <rect x="75" y="146" width="30" height="24" rx="5" fill="#334155" stroke="#64748b" strokeWidth="3" />

    {/* Neck */}
    <rect x="77" y="88" width="26" height="15" rx="5" fill="#e2b08d" />

    {/* Head */}
    <ellipse cx="90" cy="58" rx="37" ry="38" fill="#ecc09d" stroke="#b07a56" strokeWidth="3" />
    {/* Short brown hair */}
    <path d="M52 46 C50 18, 130 18, 128 46 C112 30, 68 30, 52 46 Z" fill="#432512" stroke="#261308" strokeWidth="2.5" />
    {/* Blue domino mask with yellow border */}
    <path
      d="M55 47 Q90 42 125 47 L122 67 Q104 68 90 61 Q76 68 58 67 Z"
      fill="#1d4ed8"
      stroke="#facc15"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    {/* Eyes */}
    <circle cx="74" cy="56" r={surprised ? 7.5 : 5.5} fill="#ffffff" />
    <circle cx="74" cy="56" r={surprised ? 3.5 : 2.8} fill="#0f172a" />
    <circle cx="106" cy="56" r={surprised ? 7.5 : 5.5} fill="#ffffff" />
    <circle cx="106" cy="56" r={surprised ? 3.5 : 2.8} fill="#0f172a" />
    {/* Mouth */}
    {surprised ? (
      <ellipse cx="90" cy="79" rx="9" ry="10" fill="#7f1d1d" stroke="#5c2410" strokeWidth="2.5" />
    ) : (
      <path d="M68 74 Q90 92 112 74 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="2.8" />
    )}
  </svg>
);

/**
 * Henry Danger (Kid Danger) faithfully crafted from Henry_Danger_3dd4a562.png:
 * Blonde hair, white-rimmed red mask, silver-gray tunic with red cross stripes,
 * blue sleeves with red gloves, red pants, dark boots with red panel.
 */
export const HenryDangerCharacter: React.FC<HeroProps> = ({ surprised = false, className = '' }) => (
  <svg viewBox="0 0 180 235" className={className} aria-label="Henry Danger">
    {/* Red pants */}
    <rect x="60" y="168" width="24" height="44" fill="#dc2626" stroke="#991b1b" strokeWidth="2.5" />
    <rect x="96" y="168" width="24" height="44" fill="#dc2626" stroke="#991b1b" strokeWidth="2.5" />
    {/* Dark boots with red center */}
    <rect x="54" y="206" width="32" height="20" rx="7" fill="#0f172a" />
    <rect x="64" y="209" width="12" height="13" rx="2" fill="#dc2626" />
    <rect x="94" y="206" width="32" height="20" rx="7" fill="#0f172a" />
    <rect x="104" y="209" width="12" height="13" rx="2" fill="#dc2626" />

    {/* Blue sleeves & red gloves */}
    <path d="M52 112 L24 140" stroke="#1d4ed8" strokeWidth="18" strokeLinecap="round" />
    <circle cx="22" cy="142" r="12" fill="#dc2626" stroke="#991b1b" strokeWidth="2.5" />
    <path d="M128 112 L156 140" stroke="#1d4ed8" strokeWidth="18" strokeLinecap="round" />
    <circle cx="158" cy="142" r="12" fill="#dc2626" stroke="#991b1b" strokeWidth="2.5" />

    {/* Silver-gray tunic with red cross */}
    <path d="M52 102 L46 172 L134 172 L128 102 Q90 94 52 102 Z" fill="#dbe2ea" stroke="#5b6778" strokeWidth="3.5" />
    <rect x="86" y="100" width="8" height="60" fill="#dc2626" />
    <rect x="50" y="128" width="80" height="14" fill="#dc2626" />

    {/* Belt & sky-blue bordered silver buckle */}
    <rect x="46" y="152" width="88" height="15" fill="#0f172a" />
    <rect x="76" y="148" width="28" height="22" rx="4" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="3.5" />

    {/* Neck */}
    <rect x="78" y="90" width="24" height="14" rx="5" fill="#e2b08d" />

    {/* Head */}
    <ellipse cx="90" cy="58" rx="35" ry="37" fill="#ecc09d" stroke="#b07a56" strokeWidth="3" />
    {/* Blonde parted hair */}
    <path d="M50 48 C54 14, 126 14, 130 48 C116 28, 64 28, 50 48 Z" fill="#d4a23e" stroke="#8a621c" strokeWidth="2.8" />
    {/* Red domino mask with crisp white border */}
    <path
      d="M57 48 Q90 44 123 48 L120 67 Q104 68 90 61 Q76 68 60 67 Z"
      fill="#dc2626"
      stroke="#ffffff"
      strokeWidth="3.8"
      strokeLinejoin="round"
    />
    {/* Eyes */}
    <circle cx="75" cy="57" r={surprised ? 7 : 5} fill="#ffffff" />
    <circle cx="75" cy="57" r={surprised ? 3.2 : 2.5} fill="#0f172a" />
    <circle cx="105" cy="57" r={surprised ? 7 : 5} fill="#ffffff" />
    <circle cx="105" cy="57" r={surprised ? 3.2 : 2.5} fill="#0f172a" />
    {/* Mouth */}
    {surprised ? (
      <ellipse cx="90" cy="79" rx="8" ry="10" fill="#7f1d1d" stroke="#5c2410" strokeWidth="2.5" />
    ) : (
      <path d="M70 74 Q90 89 110 74 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="2.8" />
    )}
  </svg>
);

interface FrankiniProps {
  mode?: 'laughing' | 'zapped' | 'stealing';
  withWheelbarrow?: boolean;
  wheelbarrowFull?: boolean;
  className?: string;
}

/**
 * Frankini (el villano) faithfully crafted from Frankini_2587a849.png:
 * Glossy golden-yellow pompadour, laughing squinted eyes (^ ^), wide mischievous grin,
 * orange tunic with dark V-neck, dark belt with gold round buckle,
 * pink/white/dark geometric harlequin leggings, chunky dark boots, optional wheelbarrow!
 */
export const FrankiniCharacter: React.FC<FrankiniProps> = ({
  mode = 'laughing',
  withWheelbarrow = true,
  wheelbarrowFull = false,
  className = '',
}) => {
  const isZapped = mode === 'zapped';

  return (
    <svg
      viewBox={withWheelbarrow ? '0 0 280 235' : '0 0 180 235'}
      className={className}
      aria-label="Frankini el villano"
    >
      <g className={isZapped ? 'anim-electro-zap' : ''}>
        {/* Harlequin geometric leggings (pink, white, dark slate triangles) */}
        <g>
          {/* Left leg */}
          <rect x="64" y="164" width="20" height="44" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <polygon points="64,164 84,174 64,186" fill="#d95f9c" />
          <polygon points="84,182 64,194 84,205" fill="#e2e8f0" />
          {/* Right leg */}
          <rect x="96" y="164" width="20" height="44" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <polygon points="96,164 116,174 96,184" fill="#e2e8f0" />
          <polygon points="116,180 96,192 116,204" fill="#d95f9c" />
        </g>

        {/* Chunky dark boots */}
        <polygon points="56,204 86,204 90,226 52,226" fill="#111827" stroke="#334155" strokeWidth="2.5" />
        <polygon points="94,204 124,204 128,226 90,226" fill="#111827" stroke="#334155" strokeWidth="2.5" />

        {/* Orange arms */}
        <path d="M52 110 Q28 124 38 148" stroke="#f97316" strokeWidth="17" strokeLinecap="round" fill="none" />
        <path d="M35 130 Q36 140 42 147" stroke="#111827" strokeWidth="13" strokeLinecap="round" fill="none" />
        <circle cx="44" cy="148" r="11" fill="#ecc09d" stroke="#b07a56" strokeWidth="2.5" />

        <path
          d={withWheelbarrow ? 'M128 112 Q158 128 168 148' : 'M128 112 Q152 126 144 146'}
          stroke="#f97316"
          strokeWidth="17"
          strokeLinecap="round"
          fill="none"
        />
        <circle
          cx={withWheelbarrow ? 168 : 142}
          cy={withWheelbarrow ? 148 : 146}
          r="11"
          fill="#ecc09d"
          stroke="#b07a56"
          strokeWidth="2.5"
        />

        {/* Orange tunic */}
        <path d="M52 104 L46 168 L134 168 L128 104 Z" fill="#f97316" stroke="#9a3412" strokeWidth="3.2" />
        {/* Dark V-neck */}
        <polygon points="78,104 102,104 90,136" fill="#111827" />
        {/* Dark belt with round gold buckle */}
        <rect x="47" y="142" width="86" height="14" fill="#111827" />
        <circle cx="90" cy="149" r="12" fill="#facc15" stroke="#a16207" strokeWidth="3" />

        {/* Neck */}
        <rect x="78" y="92" width="24" height="14" rx="5" fill="#e2b08d" />

        {/* Head */}
        <ellipse cx="90" cy="60" rx="34" ry="36" fill={isZapped ? '#fef08a' : '#ecc09d'} stroke="#b07a56" strokeWidth="3" />

        {/* Glossy Yellow Pompadour Hair (or frizzy spiky when zapped!) */}
        {isZapped ? (
          <path
            d="M46 44 L36 16 L60 28 L72 6 L92 24 L112 6 L120 28 L146 18 L132 46 Z"
            fill="#1e293b"
            stroke="#facc15"
            strokeWidth="3"
          />
        ) : (
          <g>
            <path
              d="M52 46 C44 16, 134 8, 134 38 C134 48, 124 46, 118 42 C96 34, 68 38, 52 46 Z"
              fill="#facc15"
              stroke="#a16207"
              strokeWidth="3.5"
            />
            <path
              d="M64 31 Q94 18 120 29"
              stroke="#fef9c3"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

        {/* Face: Laughing squint eyes & wide grin OR shocked zapped eyes */}
        {isZapped ? (
          <>
            <circle cx="74" cy="58" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="74" cy="58" r="2.5" fill="#0f172a" />
            <circle cx="106" cy="58" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="106" cy="58" r="2.5" fill="#0f172a" />
            <rect x="70" y="72" width="40" height="14" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="80" y1="72" x2="80" y2="86" stroke="#0f172a" strokeWidth="2" />
            <line x1="90" y1="72" x2="90" y2="86" stroke="#0f172a" strokeWidth="2" />
            <line x1="100" y1="72" x2="100" y2="86" stroke="#0f172a" strokeWidth="2" />
          </>
        ) : (
          <>
            {/* Arched eyebrows */}
            <path d="M62 49 Q73 41 83 49" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <path d="M97 49 Q107 41 118 49" stroke="#1e293b" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            {/* Laughing squint eyes */}
            <path d="M66 61 Q74 52 82 61" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M98 61 Q106 52 114 61" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Big mischievous laugh */}
            <path d="M65 71 Q90 93 115 71 Z" fill="#7f1d1d" stroke="#1e293b" strokeWidth="2.8" />
            <path d="M69 72 Q90 78 111 72 L108 79 Q90 83 72 79 Z" fill="#ffffff" />
          </>
        )}

        {/* Electric lightning bolts around Frankini when zapped */}
        {isZapped && (
          <g className="anim-bolt-flash">
            <polyline points="20,40 42,60 30,68 54,96" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinejoin="round" />
            <polyline points="164,32 142,58 156,64 132,94" fill="none" stroke="#facc15" strokeWidth="5" strokeLinejoin="round" />
            <polyline points="90,4 82,22 96,24 88,40" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinejoin="round" />
          </g>
        )}
      </g>

      {/* Wheelbarrow (carretilla) right in front of Frankini */}
      {withWheelbarrow && (
        <g transform="translate(150, 128)">
          {/* Money mound inside wheelbarrow when Frankini steals! */}
          {wheelbarrowFull && (
            <g>
              <rect x="26" y="-8" width="38" height="18" rx="3" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" transform="rotate(-10 45 0)" />
              <rect x="46" y="-12" width="38" height="18" rx="3" fill="#4ade80" stroke="#14532d" strokeWidth="2.5" transform="rotate(8 65 0)" />
              <rect x="34" y="2" width="42" height="18" rx="3" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" />
              <circle cx="42" cy="-10" r="8" fill="#facc15" stroke="#a16207" strokeWidth="2" />
              <circle cx="72" cy="-4" r="8" fill="#facc15" stroke="#a16207" strokeWidth="2" />
              <circle cx="58" cy="-16" r="8" fill="#fde047" stroke="#a16207" strokeWidth="2" />
              <text x="51" y="16" fontSize="13" fontWeight="900" fill="#dcfce7">$</text>
            </g>
          )}
          {/* Handle */}
          <line x1="6" y1="22" x2="36" y2="34" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          {/* Metal tray */}
          <polygon points="24,18 106,12 92,62 34,62" fill="#475569" stroke="#1e293b" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="28" y1="28" x2="100" y2="23" stroke="#94a3b8" strokeWidth="2.5" opacity="0.6" />
          {/* Support leg */}
          <polyline points="38,62 32,88 46,88" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Front axle + wheel */}
          <line x1="82" y1="58" x2="100" y2="74" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <circle cx="102" cy="76" r="17" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
          <circle cx="102" cy="76" r="7" fill="#cbd5e1" />
        </g>
      )}
    </svg>
  );
};
