import React from 'react';

interface WarungLogoProps {
  variant?: 'cabai' | 'putih' | 'arang';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

/** Small awning mark — the warung's own sign, not a generic logo tile. */
export const WarungLogo: React.FC<WarungLogoProps> = ({
  variant = 'cabai',
  size = 'md',
  showText = true,
  subtitle,
}) => {
  const dims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const ink = variant === 'putih' ? 'currentColor' : 'var(--color-cabai)';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${dims} shrink-0 flex items-center justify-center border`}
        style={{ borderColor: ink }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="w-[70%] h-[70%]" fill="none">
          <path
            d="M3 11h26v4.5a2.4 2.4 0 0 1-4.8 0 2.4 2.4 0 0 1-4.8 0 2.4 2.4 0 0 1-4.8 0 2.4 2.4 0 0 1-4.8 0A2.4 2.4 0 0 1 3 15.5V11Z"
            fill={ink}
          />
          <path d="M6 18.5v9M26 18.5v9M6 18.5h20" stroke={ink} strokeWidth="1.6" />
          <path d="M12 27.5v-5h8v5" stroke={ink} strokeWidth="1.6" />
        </svg>
      </span>

      {showText && (
        <span className="min-w-0 block">
          <span
            className={`block font-bold leading-tight ${
              size === 'lg' ? 'text-lg' : size === 'sm' ? 'text-sm' : 'text-base'
            } ${variant === 'arang' || variant === 'putih' ? 'text-current' : 'text-arang'}`}
          >
            Warung Ucok Rambe
          </span>
          {subtitle && (
            <span className="meta block truncate">{subtitle}</span>
          )}
        </span>
      )}
    </div>
  );
};
