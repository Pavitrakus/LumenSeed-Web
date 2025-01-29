// Theme Context - Standard, Anime, Barbie themes
import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export type ThemeType = 'standard' | 'anime' | 'barbie';

interface ThemeContextType {
    theme: ThemeType;
    setTheme: (theme: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<ThemeType>(() => {
        if (typeof window !== 'undefined') {
            return (localStorage.getItem('lumenseed-theme') as ThemeType) || 'standard';
        }
        return 'standard';
    });

    const setTheme = (newTheme: ThemeType) => {
        setThemeState(newTheme);
        localStorage.setItem('lumenseed-theme', newTheme);
    };

    useEffect(() => {
        const body = document.body;

        // Remove all theme classes
        body.classList.remove('theme-anime', 'theme-barbie');

        // Add new theme class if not standard
        if (theme === 'anime') {
            body.classList.add('theme-anime');
        } else if (theme === 'barbie') {
            body.classList.add('theme-barbie');
        }
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
// updated formatter
// updated transformer
// updated handler
// updated handler
// updated provider
// updated render
