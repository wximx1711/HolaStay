import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light' | 'white';
  showSubtitle?: boolean;
}

export const HolaStayLogo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'dark',
  showSubtitle = true,
}) => {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;

  const textColor =
    variant === 'white'
      ? 'text-soft-ivory'
      : variant === 'light'
      ? 'text-soft-ivory'
      : 'text-dark-espresso';

  const stayColor =
    variant === 'white' || variant === 'light'
      ? 'text-warm-orange'
      : 'text-terracotta';

  const subTextColor =
    variant === 'white' || variant === 'light'
      ? 'text-warm-cream'
      : 'text-olive';

  return (
    <div className="flex items-center gap-2.5 select-none group">
      {/* Brand Geometric Icon: House Roof + Letter H + Spatial Pin in Brand Palette */}
      <div
        className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
        style={{ width: iconSize, height: iconSize }}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          <defs>
            <linearGradient id="holaGradTerracotta" x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
              <stop stopColor="#963C08" />
              <stop offset="1" stopColor="#7A3006" />
            </linearGradient>
            <linearGradient id="holaGradOrange" x1="30" y1="20" x2="70" y2="80" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E87916" />
              <stop offset="1" stopColor="#C9630D" />
            </linearGradient>
          </defs>

          {/* Background Rounded Shield / Tile in Deep Terracotta */}
          <rect x="4" y="4" width="92" height="92" rx="24" fill="url(#holaGradTerracotta)" />

          {/* Roof gable angle & H Left Pillar in Soft Ivory */}
          <path
            d="M26 78V36L40 24V78H26Z"
            fill="#FFF8EC"
          />

          {/* Roof gable angle & H Right Pillar in Soft Ivory */}
          <path
            d="M74 78V36L60 24V78H74Z"
            fill="#FFF8EC"
          />

          {/* Central Connecting H Bridge with integrated Roof Apex */}
          <path
            d="M40 48H60V58H40V48Z"
            fill="#FFF8EC"
          />

          {/* Roof Ridge Peak Highlight in Warm Orange */}
          <path
            d="M50 16L24 38L32 44L50 28L68 44L76 38L50 16Z"
            fill="url(#holaGradOrange)"
          />

          {/* Spatial Pin / Verified Core Dot in the center in Warm Orange & Soft Ivory */}
          <circle cx="50" cy="53" r="8" fill="url(#holaGradOrange)" />
          <circle cx="50" cy="53" r="3.5" fill="#FFF8EC" />
        </svg>
      </div>

      {/* Brand Name Typography */}
      <div className="flex flex-col">
        <div className={`font-extrabold tracking-tight leading-none ${
          size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
        } ${textColor}`}>
          <span>Hola</span>
          <span className={`ml-0.5 ${stayColor}`}>Stay</span>
        </div>
        {showSubtitle && (
          <span className={`text-[10px] uppercase font-bold tracking-wider leading-none mt-0.5 ${subTextColor}`}>
            F-Stay • Hòa Lạc
          </span>
        )}
      </div>
    </div>
  );
};
