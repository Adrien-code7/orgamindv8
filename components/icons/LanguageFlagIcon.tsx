

import React from 'react';
import type { LanguageCode } from '../../types';

interface LanguageFlagIconProps {
    lang: LanguageCode;
    className?: string;
}

const flagPaths: Record<LanguageCode, React.ReactNode> = {
    fr: (
        <>
            <path d="M2,7A2,2,0,0,0,0,9v6a2,2,0,0,0,2,2H22a2,2,0,0,0,2-2V9a2,2,0,0,0-2-2Z" fill="#fff"/>
            <path fill="#0055a4" d="M0 9a2 2 0 0 1 2-2h6V17H2a2 2 0 0 1-2-2Z"/>
            <path fill="#ef4135" d="M16 7h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6Z"/>
        </>
    ),
    en: (
        <>
            <rect x="0" y="7" width="24" height="10" fill="#012169"/>
            <path d="M0 7l24 10m0-10L0 17" stroke="#fff" strokeWidth="2.5"/>
            <path d="M0 7l24 10m0-10L0 17" stroke="#C8102E" strokeWidth="1.5"/>
            <path d="M12 7v10M0 12h24" stroke="#fff" strokeWidth="4"/>
            <path d="M12 7v10M0 12h24" stroke="#C8102E" strokeWidth="2.5"/>
        </>
    ),
    'pt-br': (
        <>
            <rect x="0" y="7" width="24" height="10" fill="#009B3A"/>
            <path fill="#FFCC29" d="m12 8.5l8 3.5l-8 3.5l-8-3.5z"/>
            <circle cx="12" cy="12" r="2.5" fill="#002776"/>
        </>
    ),
    th: (
        <>
            <rect x="0" y="7" width="24" height="10" fill="#fff"/>
            <path fill="#A51931" d="M0 7h24v1.67H0zm0 8.33h24V17H0z"/>
            <path fill="#2D2A4A" d="M0 10.33h24v3.33H0z"/>
        </>
    ),
};

export const LanguageFlagIcon: React.FC<LanguageFlagIconProps> = ({ lang, className }) => {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className={className}
        >
            <defs>
              <clipPath id="clip">
                <rect x="0" y="7" width="24" height="10" rx="2" />
              </clipPath>
            </defs>
            <g clipPath="url(#clip)">
                {flagPaths[lang]}
            </g>
        </svg>
    );
};