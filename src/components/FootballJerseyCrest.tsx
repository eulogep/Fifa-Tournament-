import React from 'react';
import { CLUB_KIT_COLORS } from '../data/creativeResetData';

export function FootballJerseyCrest({
  clubId,
  size = 56,
}: {
  clubId?: string;
  size?: number;
}) {
  const kit = (clubId && CLUB_KIT_COLORS[clubId]) || {
    primary: '#1A212E',
    secondary: '#E8B931',
    code: 'RES',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-md"
    >
      <path
        d="M36 22L20 34L10 56L26 64L33 48V104H87V48L94 64L110 56L100 34L84 22L72 30C64 34 56 34 48 30L36 22Z"
        fill={kit.primary}
        stroke={kit.secondary}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M33 66L87 44V56L33 78V66Z" fill={kit.secondary} fillOpacity="0.88" />
      <path
        d="M46 25C52 33 68 33 74 25"
        stroke={kit.secondary}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <text
        x="60"
        y="93"
        textAnchor="middle"
        fill={kit.primary === '#F8FAFC' ? '#0A0D12' : '#FFFFFF'}
        fontSize="14"
        fontWeight="800"
        fontFamily="JetBrains Mono, monospace"
      >
        {kit.code}
      </text>
    </svg>
  );
}
