


import React from 'react';
import { ICONS } from '../../constants';

interface IconProps {
    iconKey: string;
    className?: string;
    isListening?: boolean;
}

export const Icon: React.FC<IconProps> = ({ iconKey, className, isListening }) => {
    const iconData = ICONS[iconKey];

    if (!iconData) {
        // Fallback for an unknown icon key
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
        );
    }

    const commonProps = {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      className: `${className} ${isListening ? 'text-[var(--color-primary)]' : ''}`
    };

    // Default to 'line'
    return (
        <svg {...commonProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isListening && <circle cx="12" cy="12" r="10" className="opacity-25" />}
            {iconData.paths}
        </svg>
    );
};