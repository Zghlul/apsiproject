import React from 'react';

interface WarungLogoProps {
  variant?: 'cabai' | 'putih' | 'arang';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

export const WarungLogo: React.FC<WarungLogoProps> = ({
  variant = 'cabai',
  size = 'md',
  showText = true,
  subtitle,
}) => {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const tileBg =
    variant === 'putih'
      ? 'bg-kartu border border-kertas-border'
      : variant === 'arang'
        ? 'bg-arang'
        : 'bg-cabai';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${dims} ${tileBg} rounded-2xl flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="w-[72%] h-[72%]" fill="none">
          {/* Awning Kunyit */}
          <path
            d="M7 14C7 11.8 8.8 10 11 10H29C31.2 10 33 11.8 33 14V18.5C33 19.6 32.1 20.5 31 20.5C29.9 20.5 29 19.6 29 18.5C29 19.6 28.1 20.5 27 20.5C25.9 20.5 25 19.6 25 18.5C25 19.6 24.1 20.5 23 20.5C21.9 20.5 21 19.6 21 18.5C21 19.6 20.1 20.5 19 20.5C17.9 20.5 17 19.6 17 18.5C17 19.6 16.1 20.5 15 20.5C13.9 20.5 13 19.6 13 18.5C13 19.6 12.1 20.5 11 20.5C9.9 20.5 9 19.6 9 18.5V18.5C7.9 18.5 7 17.6 7 16.5V14Z"
            fill="#E8A317"
          />
          {/* Body Toko */}
          <rect
            x="9.5"
            y="20"
            width="21"
            height="11.5"
            rx="2.2"
            fill={variant === 'putih' ? '#B8321F' : '#FFFFFF'}
          />
          {/* Titik Meja Kasir / Lentera */}
          <circle
            cx="20"
            cy="25.8"
            r="2.4"
            fill={variant === 'putih' ? '#FFFFFF' : '#B8321F'}
          />
        </svg>
      </div>

      {showText && (
        <div className="min-w-0">
          <div
            className={`font-bold tracking-tight leading-tight ${
              size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg'
            } ${variant === 'arang' ? 'text-white' : 'text-arang'}`}
          >
            Warung Ucok Rambe
          </div>
          {subtitle && (
            <div
              className={`text-xs font-medium truncate ${
                variant === 'arang' ? 'text-white/75' : 'text-abu'
              }`}
            >
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
