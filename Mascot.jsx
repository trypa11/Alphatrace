/* Mascot — Athena's owl, friendly cartoon version */
function Mascot({ size = 180, mood = 'happy', style = {} }) {
  // mood: happy | wink | cheer | sleep
  const eyeR = size * 0.06;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ ...style, display: 'block' }}>
      {/* feet */}
      <ellipse cx="78" cy="184" rx="14" ry="6" fill="#E8B22E" />
      <ellipse cx="122" cy="184" rx="14" ry="6" fill="#E8B22E" />
      {/* body */}
      <ellipse cx="100" cy="120" rx="70" ry="64" fill="#C68863" />
      {/* belly */}
      <ellipse cx="100" cy="130" rx="44" ry="48" fill="#FFF4E0" />
      {/* wings */}
      <path d="M36 110 Q20 150 48 170 Q54 140 56 118 Z" fill="#A3704E" />
      <path d="M164 110 Q180 150 152 170 Q146 140 144 118 Z" fill="#A3704E" />
      {/* feather tufts on head */}
      <path d="M58 60 Q54 40 72 48 Q66 58 58 60 Z" fill="#A3704E" />
      <path d="M142 60 Q146 40 128 48 Q134 58 142 60 Z" fill="#A3704E" />
      {/* head */}
      <ellipse cx="100" cy="78" rx="62" ry="54" fill="#C68863" />
      {/* eye discs */}
      <circle cx="78" cy="76" r="22" fill="#FFF4E0" />
      <circle cx="122" cy="76" r="22" fill="#FFF4E0" />
      {/* eyes */}
      {mood === 'wink' ? (
        <>
          <circle cx="78" cy="76" r={eyeR * 1.6} fill="#2B2D42" />
          <circle cx="80" cy="73" r={eyeR * 0.6} fill="#fff" />
          <path d="M110 76 Q122 70 134 76" stroke="#2B2D42" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'sleep' ? (
        <>
          <path d="M66 76 Q78 70 90 76" stroke="#2B2D42" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M110 76 Q122 70 134 76" stroke="#2B2D42" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'cheer' ? (
        <>
          <path d="M70 78 L86 70 L86 86 Z" fill="#2B2D42" />
          <path d="M130 78 L114 70 L114 86 Z" fill="#2B2D42" />
        </>
      ) : (
        <>
          <circle cx="78" cy="76" r={eyeR * 1.6} fill="#2B2D42" />
          <circle cx="80" cy="73" r={eyeR * 0.6} fill="#fff" />
          <circle cx="122" cy="76" r={eyeR * 1.6} fill="#2B2D42" />
          <circle cx="124" cy="73" r={eyeR * 0.6} fill="#fff" />
        </>
      )}
      {/* beak */}
      <path d="M94 94 L106 94 L100 106 Z" fill="#E8B22E" stroke="#C18D1C" strokeWidth="1.5" />
      {/* cheek blush */}
      <circle cx="64" cy="92" r="6" fill="#F4ABC4" opacity="0.6" />
      <circle cx="136" cy="92" r="6" fill="#F4ABC4" opacity="0.6" />
    </svg>
  );
}

window.Mascot = Mascot;
