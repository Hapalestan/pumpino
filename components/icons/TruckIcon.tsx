import React from 'react';

const TruckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 17H6V6h11v5m-4 0h5l-2 4H9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 17H4.5A1.5 1.5 0 013 15.5V7.5A1.5 1.5 0 014.5 6H6" />
    </svg>
);

export default TruckIcon;
