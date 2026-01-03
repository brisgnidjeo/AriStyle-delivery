import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeType = 'light' | 'dark';

interface ThemeColors {
    // Backgrounds
    background: string;
    card: string;
    surface: string;

    // Text
    text: string;
    textSecondary: string;
    textInverse: string;

    // Primary
    primary: string;
    primaryDark: string;
    primaryLight: string;

    // Status
    success: string;
    warning: string;
    danger: string;
    info: string;

    // UI Elements
    border: string;
    shadow: string;
    overlay: string;
}

interface ThemeContextType {
    theme: ThemeType;
    colors: ThemeColors;
    toggleTheme: () => void;
    setTheme: (theme: ThemeType) => void;
}

const lightColors: ThemeColors = {
    background: '#f8f9fa',
    card: '#ffffff',
    surface: '#ffffff',

    text: '#2f2f3b',
    textSecondary: '#6e6e7d',
    textInverse: '#ffffff',

    primary: '#7367f0',
    primaryDark: '#5e50ee',
    primaryLight: '#9e95f5',

    success: '#28c76f',
    warning: '#ff9f43',
    danger: '#ea5455',
    info: '#00cfe8',

    border: 'rgba(0, 0, 0, 0.08)',
    shadow: 'rgba(0, 0, 0, 0.1)',
    overlay: 'rgba(0, 0, 0, 0.5)',
};

const darkColors: ThemeColors = {
    background: '#161616',
    card: '#1f1f1f',
    surface: '#2a2a2a',

    text: '#e1e1e1',
    textSecondary: '#b6b6b6',
    textInverse: '#161616',

    primary: '#7367f0',
    primaryDark: '#5e50ee',
    primaryLight: '#9e95f5',

    success: '#28c76f',
    warning: '#ff9f43',
    danger: '#ea5455',
    info: '#00cfe8',

    border: 'rgba(255, 255, 255, 0.08)',
    shadow: 'rgba(0, 0, 0, 0.3)',
    overlay: 'rgba(0, 0, 0, 0.7)',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@delivery_app_theme';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [theme, setThemeState] = useState<ThemeType>('dark');
    const [colors, setColors] = useState<ThemeColors>(darkColors);

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
            if (savedTheme === 'light' || savedTheme === 'dark') {
                setThemeState(savedTheme);
                setColors(savedTheme === 'light' ? lightColors : darkColors);
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        }
    };

    const setTheme = async (newTheme: ThemeType) => {
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
            setThemeState(newTheme);
            setColors(newTheme === 'light' ? lightColors : darkColors);
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, colors, toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
