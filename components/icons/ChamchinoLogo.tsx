import React from 'react';

const ChamchinoLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 150 40"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="چمچینو"
  >
    <defs>
      <linearGradient id="gearGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#2563eb', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    
    {/* Gear Icon */}
    <g transform="translate(20 20)">
      <path 
        fill="url(#gearGradient)"
        d="M 0.000 16.000 L 4.131 15.421 L 5.869 11.421 L 9.239 12.830 L 11.421 9.239 L 15.421 5.869 L 16.000 0.000 L 11.421 -5.869 L 12.830 -9.239 L 9.239 -11.421 L 5.869 -15.421 L 0.000 -16.000 L -5.869 -15.421 L -9.239 -12.830 L -11.421 -9.239 L -15.421 -5.869 L -16.000 0.000 L -15.421 4.131 L -11.421 5.869 L -9.239 9.239 L -5.869 11.421 L -4.131 15.421 L 0.000 16.000 Z M 0.000 10.000 A 10.000 10.000 0 0 0 0.000 -10.000 A 10.000 10.000 0 0 0 0.000 10.000 Z"
      />
      {/* Stylized 'چ' (Che) */}
      <path 
        fill="white"
        transform="translate(-1, -1) scale(0.9)"
        d="M -3.14,-1.84 C -3.14,-1.84 -6.86,4.16 -1.14,6.16 C 4.58,8.16 7.14,1.84 5.14,-0.84 C 3.14,-3.52 -0.86,-5.16 -0.86,-5.16 L -0.86,-7.16 L 8.14,-7.16 L 8.14,-5.16 L 2.14,-5.16 C 2.14,-5.16 4.42,-0.18 1.14,1.16 C -2.14,2.5 -2.14,-1.84 -2.14,-1.84 L -3.14,-1.84 Z"
      />
      <circle cx="-0.5" cy="1" r="1.2" fill="white" />
      <circle cx="2.5" cy="-2" r="1.2" fill="white" />
      <circle cx="-3.5" cy="-5" r="1.2" fill="white" />
    </g>

    {/* Text "چمچینو" */}
    <text
      x="45"
      y="28"
      fontFamily="Vazirmatn, sans-serif"
      fontSize="24"
      fontWeight="bold"
      fill="#1f2937"
    >
      چمچینو
    </text>
  </svg>
);

export default ChamchinoLogo;
