import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { Language, LocalizationContextType, Translations } from '../types';
import { en, ar } from '../localization/strings';

const translations: { [key in Language]: Translations } = { en, ar };

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>('ar');

    const t = useCallback((key: string): string => {
        return translations[language][key] || key;
    }, [language]);

    // FIX: Explicitly set the return type of useMemo to 'ltr' | 'rtl' to prevent type widening to 'string'.
    const direction = useMemo<'ltr' | 'rtl'>(() => (language === 'ar' ? 'rtl' : 'ltr'), [language]);

    const value = useMemo(() => ({
        language,
        setLanguage,
        t,
        direction,
    }), [language, t, direction]);

    return (
        <LocalizationContext.Provider value={value}>
            {children}
        </LocalizationContext.Provider>
    );
};

export const useLocalization = (): LocalizationContextType => {
    const context = useContext(LocalizationContext);
    if (context === undefined) {
        throw new Error('useLocalization must be used within a LocalizationProvider');
    }
    return context;
};