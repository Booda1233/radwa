import React from 'react';
import { useTheme } from '../hooks/useTheme';

const SunIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const MoonIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

export const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="w-14 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center p-1 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-blue-light"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
             <div className="relative w-full h-full">
                <span className={`absolute top-1/2 -translate-y-1/2 left-0.5 transition-opacity duration-300 ${theme === 'light' ? 'opacity-100' : 'opacity-0'}`}>
                    <SunIcon className="w-5 h-5 text-yellow-500" />
                </span>
                <span className={`absolute top-1/2 -translate-y-1/2 right-0.5 transition-opacity duration-300 ${theme === 'dark' ? 'opacity-100' : 'opacity-0'}`}>
                    <MoonIcon className="w-5 h-5 text-blue-300" />
                </span>
                <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-in-out ${
                        theme === 'dark' ? 'translate-x-7' : 'translate-x-0'
                    }`}
                />
             </div>
        </button>
    );
};