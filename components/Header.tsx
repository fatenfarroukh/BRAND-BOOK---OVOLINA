
import React from 'react';
import { translations } from '../i18n';
import type { Language } from '../types';

interface HeaderProps {
    language: Language;
    onLanguageChange: (lang: Language) => void;
}

const Header: React.FC<HeaderProps> = ({ language, onLanguageChange }) => {
    const t = translations[language];

    return (
        <header className="bg-white/50 backdrop-blur-md shadow-sm sticky top-0 z-10">
            <div className="container mx-auto px-4 py-4 relative flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#FF007A] whitespace-nowrap">
                        {t.headerTitle}
                    </h1>
                    <p className="text-sm text-gray-600 tracking-wider mt-2">{t.headerSubtitle}</p>
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                     <select
                        value={language}
                        onChange={(e) => onLanguageChange(e.target.value as Language)}
                        className="bg-white/80 border border-gray-300 rounded-md p-2 text-sm text-gray-700 focus:ring-2 focus:ring-[#FF007A] focus:outline-none"
                    >
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                        <option value="ar">العربية</option>
                    </select>
                </div>
            </div>
        </header>
    );
};

export default Header;