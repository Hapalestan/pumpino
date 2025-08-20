import React from 'react';

const QrCodeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6.5 6.5v-2.5m-2.5 2.5h-1.5a2 2 0 01-2-2v-1.5m-2.5-11.5v-1.5a2 2 0 012-2h1.5m11.5 2.5h1.5a2 2 0 00-2-2h-1.5m-14 11.5h1.5a2 2 0 002-2v-1.5m0-1.5v-1.5a2 2 0 00-2-2h-1.5m6.5 11.5v-1.5a2 2 0 00-2-2h-1.5m1.5 2.5v1.5a2 2 0 002 2h1.5m6-6.5h-1.5a2 2 0 01-2-2v-1.5m0-1.5v-1.5a2 2 0 012-2h1.5" />
    </svg>
);

export default QrCodeIcon;