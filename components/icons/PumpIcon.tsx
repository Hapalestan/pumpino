
import React from 'react';

const PumpIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M18 6a6 6 0 0 0-12 0v1H4v10h2v-4h2v4h4v-4h2v4h2V7h-2V6zM8 6a4 4 0 0 1 8 0v1H8V6z" />
  </svg>
);

export default PumpIcon;