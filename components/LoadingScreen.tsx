
import React from 'react';
import { LogoIcon } from './icons';
import { useLocalization } from '../hooks/useLocalization';

const LoadingScreen: React.FC = () => {
    const { t } = useLocalization();

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-brand-blue-dark to-brand-blue-light text-white">
            <div className="animate-fade-scale-in text-center">
                <LogoIcon className="h-24 w-24 mx-auto mb-4" />
                <h1 className="text-4xl md:text-5xl font-bold font-cairo">{t('appName')}</h1>
                <p className="mt-2 text-lg md:text-xl font-cairo opacity-80">{t('appSubtitle')}</p>
            </div>
            <style>{`
                @keyframes fade-scale-in {
                    from {
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                .animate-fade-scale-in {
                    animation: fade-scale-in 1.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default LoadingScreen;
