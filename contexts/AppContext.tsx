
import { createContext } from 'react';
import type { ColorTheme } from '../types';
import { THEMES } from '../constants';

// Theme Context
export interface ThemeContextType {
    theme: ColorTheme;
    setTheme: (theme: ColorTheme) => void;
}
export const ThemeContext = createContext<ThemeContextType>({
    theme: THEMES[0],
    setTheme: () => console.warn('no theme provider'),
});
