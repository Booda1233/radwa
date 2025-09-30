import React from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { LogoIcon, UserGroupIcon, ChatBubbleIcon, ArrowLeftIcon, ArrowRightIcon } from './icons';
import { ThemeToggle } from './ThemeToggle';
import type { Language } from '../types';

interface HeaderProps {
    currentView: string;
    setCurrentView: (view: 'dashboard' | 'chat') => void;
    onBack: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, onBack }) => {
    const { language, setLanguage, t, direction } = useLocalization();

    const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setLanguage(e.target.value as Language);
    };

    const navButtonClasses = "p-2 rounded-lg transition-colors duration-200";
    const activeNavButtonClasses = "bg-brand-blue-light text-white";
    const inactiveNavButtonClasses = "hover:bg-blue-100 dark:hover:bg-gray-700";

    return (
        <header className="bg-white dark:bg-brand-surface-dark shadow-md dark:shadow-gray-700/50 p-4 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-4">
                {currentView === 'student-detail' ? (
                     <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                        {direction === 'rtl' ? <ArrowRightIcon className="h-6 w-6 text-brand-blue-dark dark:text-brand-yellow"/> : <ArrowLeftIcon className="h-6 w-6 text-brand-blue-dark dark:text-brand-yellow"/>}
                    </button>
                ) : (
                    <LogoIcon className="h-10 w-10 text-brand-blue-dark dark:text-brand-yellow" />
                )}
                <h1 className="text-xl font-bold text-brand-blue-dark dark:text-white hidden sm:block">{t('appName')}</h1>
            </div>
            
            {currentView !== 'student-detail' && (
                <nav className="flex items-center gap-2 bg-gray-100 dark:bg-brand-bg-dark p-1 rounded-lg">
                    <button
                        onClick={() => setCurrentView('dashboard')}
                        className={`${navButtonClasses} ${currentView === 'dashboard' ? activeNavButtonClasses : inactiveNavButtonClasses}`}
                        title={t('dashboard')}
                        aria-pressed={currentView === 'dashboard'}
                    >
                       <UserGroupIcon className={`h-6 w-6 ${currentView === 'dashboard' ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}/>
                    </button>
                    <button
                        onClick={() => setCurrentView('chat')}
                        className={`${navButtonClasses} ${currentView === 'chat' ? activeNavButtonClasses : inactiveNavButtonClasses}`}
                        title={t('aiChat')}
                        aria-pressed={currentView === 'chat'}
                    >
                       <ChatBubbleIcon className={`h-6 w-6 ${currentView === 'chat' ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}/>
                    </button>
                </nav>
            )}

            <div className="flex items-center gap-4">
                 <ThemeToggle />
                <select 
                    value={language} 
                    onChange={handleLanguageChange}
                    className="bg-gray-100 dark:bg-gray-700 dark:text-white border-none rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-brand-blue-light"
                >
                    <option value="ar">العربية</option>
                    <option value="en">English</option>
                </select>
            </div>
        </header>
    );
};

export default Header;