import React from 'react';

const CheckManagementIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6m-5 4h.01M9 16h.01M4.75 3h14.5a.75.75 0 01.75.75v16.5a.75.75 0 01-.75.75H4.75a.75.75 0 01-.75-.75V3.75A.75.75 0 014.75 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v2m8-2v2" />
    </svg>
);

export default CheckManagementIcon;