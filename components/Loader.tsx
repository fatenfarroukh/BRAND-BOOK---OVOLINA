
import React from 'react';
import type { Language } from '../types';
import { translations } from '../i18n';

interface LoaderProps {
    language: Language;
}

const Loader: React.FC<LoaderProps> = ({ language }) => {
    const t = translations[language];
    return (
        <div className="flex flex-col items-center justify-center text-center py-20">
            <div className="w-16 h-16 border-4 border-t-4 border-[#FF007A] border-t-transparent rounded-full animate-spin"></div>
            <h3 className="text-2xl font-bold text-gray-800 mt-6">{t.generatingTitle}</h3>
            <p className="text-gray-600 mt-2">{t.generatingDescription}</p>
        </div>
    );
};

export default Loader;