import React from 'react';

const SealIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l-4 4-4-4 4-4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15a5 5 0 015-5m-5 5a5 5 0 005 5m0-5a5 5 0 01-5 5m5-5a5 5 0 00-5-5" />
    </svg>
);

export default SealIcon;
