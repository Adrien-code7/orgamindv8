
import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import type { LanguageCode } from '../types';
import { translations } from '../i18n/translations';

interface LanguageContextType {
    language: LanguageCode;
    setLanguage: (language: LanguageCode) => void;
    t: (key: string, replacements?: Record<string, string>) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<LanguageCode>(() => {
        const savedLang = localStorage.getItem('orgaMindLanguage');
        return (savedLang as LanguageCode) || 'fr';
    });

    useEffect(() => {
        localStorage.setItem('orgaMindLanguage', language);
    }, [language]);

    const t = useCallback((key: string, replacements: Record<string, string> = {}) => {
        let translation = translations[language][key] || translations['en'][key] || key;
        Object.keys(replacements).forEach(placeholder => {
            translation = translation.replace(`{${placeholder}}`, replacements[placeholder]);
        });
        return translation;
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
