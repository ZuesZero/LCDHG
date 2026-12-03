import React from 'react';

interface CompasEmblemProps {
  className?: string;
  size?: number;
}

export const CompasEmblem: React.FC<CompasEmblemProps> = ({ className = '', size = 110 }) => {
  return (
    <div 
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full drop-shadow-[0_0_15px_rgba(229,184,59,0.35)]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="emblemBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </radialGradient>
          
          <linearGradient id="goldRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="40%" stopColor="#eab308" />
            <stop offset="70%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#854d0e" />
          </linearGradient>

          <linearGradient id="shieldBlue" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="50%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          <linearGradient id="bannerGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>

          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Laurel / Starburst Ring */}
        <circle cx="100" cy="100" r="95" fill="none" stroke="url(#goldRing)" strokeWidth="3" strokeDasharray="6 3" opacity="0.85" />
        <circle cx="100" cy="100" r="90" fill="url(#emblemBg)" stroke="#c2410c" strokeWidth="2.5" />

        {/* Red Flag / Pennant at top */}
        <path d="M96 24 L100 12 L104 24 Z" fill="#b91c1c" />
        <path d="M100 12 L125 18 L100 24 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
        <line x1="100" y1="12" x2="100" y2="48" stroke="#78350f" strokeWidth="2.5" />

        {/* Outer Circular Laurel Branches (Green & Gold) */}
        <path
          d="M 28 100 C 28 55, 55 28, 100 28"
          fill="none"
          stroke="#15803d"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="2 6"
        />
        <path
          d="M 172 100 C 172 55, 145 28, 100 28"
          fill="none"
          stroke="#15803d"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="2 6"
        />
        <path
          d="M 28 100 C 28 145, 55 172, 100 172"
          fill="none"
          stroke="#15803d"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="2 6"
        />
        <path
          d="M 172 100 C 172 145, 145 172, 100 172"
          fill="none"
          stroke="#15803d"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="2 6"
        />

        {/* Heavy Barbell / Iron Element behind Shield */}
        {/* Left Plate Stack */}
        <rect x="25" y="82" width="6" height="36" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1" />
        <rect x="33" y="76" width="8" height="48" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
        <rect x="43" y="70" width="9" height="60" rx="2" fill="#0f172a" stroke="#e2e8f0" strokeWidth="0.8" />
        {/* Bar */}
        <rect x="52" y="96" width="96" height="8" rx="1" fill="url(#goldRing)" stroke="#451a03" strokeWidth="0.8" />
        {/* Right Plate Stack */}
        <rect x="148" y="70" width="9" height="60" rx="2" fill="#0f172a" stroke="#e2e8f0" strokeWidth="0.8" />
        <rect x="159" y="76" width="8" height="48" rx="2" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
        <rect x="169" y="82" width="6" height="36" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1" />

        {/* Central Heraldic Coat of Arms Shield (Blue & Gold) */}
        <path
          d="M 75 58 L 125 58 L 125 106 C 125 128, 100 144, 100 144 C 100 144, 75 128, 75 106 Z"
          fill="url(#shieldBlue)"
          stroke="#facc15"
          strokeWidth="3"
        />

        {/* Inner Shield Details: Gold Castle / Lion Rampant motif */}
        {/* Gold Border in shield */}
        <path
          d="M 80 63 L 120 63 L 120 104 C 120 122, 100 136, 100 136 C 100 136, 80 122, 80 104 Z"
          fill="none"
          stroke="#eab308"
          strokeWidth="1.5"
        />
        {/* Golden Cross / Crown inside shield */}
        <path d="M 96 70 L 104 70 L 104 76 L 110 76 L 110 82 L 104 82 L 104 98 L 96 98 L 96 82 L 90 82 L 90 76 L 96 76 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.6" />
        {/* Two heraldic pine trees / lions rampant on sides */}
        <circle cx="88" cy="100" r="4" fill="#22c55e" stroke="#15803d" strokeWidth="0.8" />
        <circle cx="112" cy="100" r="4" fill="#22c55e" stroke="#15803d" strokeWidth="0.8" />

        {/* Crossed Swords / Halberds Behind Shield */}
        <line x1="58" y1="50" x2="142" y2="134" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="142" y1="50" x2="58" y2="134" stroke="#94a3b8" strokeWidth="2.5" />
        {/* Sword Pommels / Guards */}
        <circle cx="58" cy="50" r="3" fill="#facc15" />
        <circle cx="142" cy="50" r="3" fill="#facc15" />

        {/* Banner at Bottom: "LOS COMPAS DE HIERRO" */}
        <path
          d="M 38 152 Q 100 168 162 152 L 158 170 Q 100 186 42 170 Z"
          fill="url(#bannerGold)"
          stroke="#78350f"
          strokeWidth="1.5"
        />
        {/* Banner Text Ribbons */}
        <text
          x="100"
          y="163"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          fill="#1e1b4b"
          letterSpacing="0.6"
        >
          LOS COMPAS DE HIERRO
        </text>
        <text
          x="100"
          y="173"
          textAnchor="middle"
          fontSize="7"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          fill="#7f1d1d"
          letterSpacing="1.2"
        >
          GDL
        </text>
      </svg>
    </div>
  );
};
