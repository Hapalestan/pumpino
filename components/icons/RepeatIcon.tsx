
import React from 'react';

const RepeatIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 2l4 4-4 4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 019-9h9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 22l-4-4 4-4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9H3" />
    </svg>
);

export default RepeatIcon;