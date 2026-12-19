import React from 'react';

export interface UmashiStampProps {
  size?: 'sm' | 'md';
  className?: string;
}

export const UmashiStamp: React.FC<UmashiStampProps> = ({
  size = 'md',
  className = '',
}) => {
  const dimensions =
    size === 'sm' ? 'w-[96px] h-[42px]' : 'w-[116px] h-[50px]';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 118 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none -rotate-3 text-[#E51B1B] ${dimensions} ${className}`.trim()}
    >
      <rect
        x="1.5"
        y="1.5"
        width="115"
        height="49"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="4.5"
        y="4.5"
        width="109"
        height="43"
        rx="4"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.65"
      />
      <text
        x="59"
        y="25"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: "'Archivo', system-ui, sans-serif",
          fontWeight: 900,
          fontSize: '15.5px',
          letterSpacing: '0.1em',
        }}
      >
        UMĀSHI
      </text>
      <line
        x1="14"
        y1="30.5"
        x2="104"
        y2="30.5"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.55"
      />
      <text
        x="59"
        y="41.5"
        textAnchor="middle"
        fill="currentColor"
        style={{
          fontFamily: "'Geist Mono', ui-monospace, monospace",
          fontWeight: 600,
          fontSize: '7px',
          letterSpacing: '0.2em',
        }}
      >
        SALAVERRY
      </text>
    </svg>
  );
};
