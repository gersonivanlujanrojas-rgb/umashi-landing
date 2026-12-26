import React from 'react';

export interface ProductPlaceholderTileProps {
  compact?: boolean;
  className?: string;
}

export const ProductPlaceholderTile: React.FC<ProductPlaceholderTileProps> = ({
  compact = false,
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`relative w-full h-full bg-[#161619] flex items-center justify-center overflow-hidden select-none ${className}`.trim()}
  >
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,27,27,0.12)_0%,transparent_68%)] pointer-events-none" />
    <svg
      viewBox="0 0 180 180"
      fill="none"
      className="absolute -bottom-8 -right-8 w-36 h-36 text-white/[0.04] pointer-events-none"
    >
      <circle cx="135" cy="135" r="36" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="135" cy="135" r="62" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="135" cy="135" r="88" stroke="currentColor" strokeWidth="1.2" />
    </svg>
    {compact ? (
      <div className="relative z-10 w-10 h-10 rounded-lg bg-[#E51B1B]/12 border border-[#E51B1B]/25 flex items-center justify-center">
        <span className="font-display text-[9px] font-extrabold tracking-tight text-[#E51B1B]/85">
          UMĀSHI
        </span>
      </div>
    ) : (
      <div className="relative z-10 flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08]">
        <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#F4EFE6]/85 leading-none">
          UMĀSHI
        </span>
        <span className="font-mono-ui text-[10px] uppercase tracking-[0.22em] text-[#E51B1B]/85 font-semibold leading-none">
          MAKI BAR
        </span>
      </div>
    )}
  </div>
);
