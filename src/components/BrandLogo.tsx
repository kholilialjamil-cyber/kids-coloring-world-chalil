import React from "react";

interface BrandLogoProps {
  compact?: boolean;
  stacked?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, stacked = false }) => {
  if (stacked) {
    return (
      <div className="flex flex-col items-center text-center select-none gap-1">
        <div className="relative">
          <svg viewBox="0 0 88 62" className="w-20 h-14 overflow-visible" aria-hidden="true">
            <path d="M12 22 C12 18 28 16 44 26 L44 54 C28 46 12 48 12 50 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M76 22 C76 18 60 16 44 26 L44 54 C60 46 76 48 76 50 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M18 24 C25 22 35 24 44 30 L44 48 C35 42 25 41 18 43 Z" fill="#38BDF8" opacity="0.65" />
            <path d="M70 24 C63 22 53 24 44 30 L44 48 C53 42 63 41 70 43 Z" fill="#86EFAC" opacity="0.65" />
            <circle cx="44" cy="14" r="5" fill="#FACC15" className="animate-twinkle-star" />
            <path d="M26 10 L28 14 L32 16 L28 18 L26 22 L24 18 L20 16 L24 14 Z" fill="#F59E0B" className="animate-twinkle-star" style={{ animationDelay: "0.6s" }} />
            <path d="M62 8 L64 12 L68 14 L64 16 L62 20 L60 16 L56 14 L60 12 Z" fill="#EC4899" className="animate-twinkle-star" style={{ animationDelay: "1.1s" }} />
          </svg>
        </div>
        <div className="leading-none">
          <p className="font-display font-bold text-2xl tracking-tight text-sky-600">
            Kids Coloring
          </p>
          <p className="font-display font-bold text-lg tracking-wide text-orange-500 -mt-0.5">
            World
          </p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-sky-100/90 border border-sky-200 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-sky-800 uppercase">
            by Kholili Digital
          </span>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 select-none">
        <svg viewBox="0 0 44 44" className="w-9 h-9 shrink-0" aria-hidden="true">
          <circle cx="22" cy="22" r="20" fill="#FF6B35" stroke="#FFFFFF" strokeWidth="3" />
          <path
            d="M22 8C14.8 8 9 13.8 9 21c0 6.1 4.4 11.2 10.2 12.6 1.5.4 2.8-.8 2.8-2.3v-1.2c0-1.3 1-2.3 2.3-2.3h2.2C31.2 27.8 35 24 35 19.3 35 13 29.2 8 22 8z"
            fill="#FFFFFF"
          />
          <circle cx="16.5" cy="18.5" r="2.7" fill="#EF4444" />
          <circle cx="22" cy="14.5" r="2.7" fill="#FACC15" />
          <circle cx="28" cy="18" r="2.7" fill="#22C55E" />
          <circle cx="18" cy="24.5" r="2.7" fill="#0EA5E9" />
        </svg>
        <div className="leading-tight">
          <span className="block font-display font-bold text-lg sm:text-xl tracking-tight text-sky-950 whitespace-nowrap">
            Kids Coloring World
          </span>
          <span className="block text-[10px] font-extrabold tracking-wide text-sky-700 uppercase">
            Kholili Digital
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="select-none flex flex-col items-start">
      <svg
        viewBox="0 0 540 160"
        className="w-full max-w-[440px] h-auto overflow-visible"
        role="img"
        aria-label="Kids Coloring World"
      >
        <defs>
          <filter id="kcw-shadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="0" floodColor="#0369A1" floodOpacity="0.32" />
          </filter>
        </defs>
        <g filter="url(#kcw-shadow)">
          <text
            x="6"
            y="68"
            fontFamily="Fredoka, ui-rounded, sans-serif"
            fontWeight="700"
            fontSize="68"
            stroke="#FFFFFF"
            strokeWidth="12"
            paintOrder="stroke fill"
            strokeLinejoin="round"
            letterSpacing="1"
          >
            <tspan fill="#FF6B35">K</tspan>
            <tspan fill="#FACC15">I</tspan>
            <tspan fill="#22C55E">D</tspan>
            <tspan fill="#0EA5E9">S</tspan>
            <tspan fill="#0EA5E9"> </tspan>
            <tspan fill="#EC4899">C</tspan>
            <tspan fill="#A855F7">O</tspan>
            <tspan fill="#FF6B35">L</tspan>
            <tspan fill="#22C55E">O</tspan>
            <tspan fill="#0EA5E9">R</tspan>
            <tspan fill="#F59E0B">I</tspan>
            <tspan fill="#EC4899">N</tspan>
            <tspan fill="#22C55E">G</tspan>
          </text>
          <text
            x="8"
            y="138"
            fontFamily="Fredoka, ui-rounded, sans-serif"
            fontWeight="700"
            fontSize="66"
            stroke="#FFFFFF"
            strokeWidth="12"
            paintOrder="stroke fill"
            strokeLinejoin="round"
            letterSpacing="4"
          >
            <tspan fill="#0284C7">W</tspan>
            <tspan fill="#FF6B35">O</tspan>
            <tspan fill="#22C55E">R</tspan>
            <tspan fill="#EC4899">L</tspan>
            <tspan fill="#F59E0B">D</tspan>
          </text>
        </g>
        {/* Playful paintbrush accent */}
        <g transform="translate(310, 88) rotate(-14)">
          <rect x="0" y="20" width="94" height="16" rx="8" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="86" y="16" width="22" height="24" rx="5" fill="#CBD5E1" stroke="#FFFFFF" strokeWidth="4" />
          <path
            d="M108 14 C132 10 144 20 148 28 C144 36 130 46 108 42 Z"
            fill="#EC4899"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
          <circle cx="136" cy="24" r="4" fill="#FACC15" />
        </g>
      </svg>
      <span className="mt-1 inline-flex items-center rounded-full bg-white/90 border border-sky-200 px-3 py-0.5 text-xs font-extrabold tracking-wide text-sky-800 shadow-xs">
        © Kholili Digital
      </span>
    </div>
  );
};
