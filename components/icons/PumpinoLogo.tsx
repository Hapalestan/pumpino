import React from 'react';

const PumpinoLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 150 40"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="پمپینو"
  >
    <defs>
      <linearGradient id="pumpinoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#3b82f6' }} />
        <stop offset="100%" style={{ stopColor: '#2563eb' }} />
      </linearGradient>
    </defs>
    
    <g transform="translate(20 20)">
      <path 
        fill="url(#pumpinoGradient)"
        d="M -12,-15 H 0 A 8 8 0 0 1 8 -7 V 7 A 8 8 0 0 1 0 15 H -12 V -15 Z"
      />
      <circle cx="0" cy="0" r="7" fill="white" />
      <path 
        fill="url(#pumpinoGradient)"
        d="M 0,-5 A 5 5 0 0 1 5,0 A 5 5 0 0 1 0,5 A 5 5 0 0 1 -5,0 A 5 5 0 0 1 0,-5 M 0,-2 A 2 2 0 0 0 -2,0 A 2 2 0 0 0 0,2 A 2 2 0 0 0 2,0 A 2 2 0 0 0 0,-2 Z"
      />
    </g>

    <text
      x="45"
      y="28"
      fontFamily="Vazirmatn, sans-serif"
      fontSize="24"
      fontWeight="bold"
      fill="#1f2937"
    >
      پمپینو
    </text>
  </svg>
);

export default PumpinoLogo;