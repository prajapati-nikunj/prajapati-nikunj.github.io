import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { palettes, type Palette } from '../config/palettes';

const STORAGE_KEY = 'palette';

interface ThemeValue {
    palette: Palette;
    setPalette: (id: string) => void;
}

const ThemeContext = createContext<ThemeValue>({ palette: palettes[0], setPalette: () => {} });

const findPalette = (id: string | null | undefined) => palettes.find((p) => p.id === id) ?? palettes[0];

/** Adds the font stylesheet once. The default pair is already linked from index.html. */
function loadFonts({ id, fonts }: Palette) {
    const linkId = `fonts-${id}`;
    if (id === palettes[0].id || document.getElementById(linkId)) return;
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${f}`).join('&')}&display=swap`;
    document.head.append(link);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    // An inline script in index.html has already set the saved palette, so the first paint is right.
    const [id, setId] = useState(() => findPalette(document.documentElement.dataset.palette).id);
    const palette = findPalette(id);

    useEffect(() => {
        document.documentElement.dataset.palette = palette.id;
        const background = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
        loadFonts(palette);
    }, [palette]);

    const setPalette = useCallback((next: string) => {
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Private browsing: the choice simply lasts for this visit.
        }
        const apply = () => {
            document.documentElement.dataset.palette = next;
            flushSync(() => setId(next));
        };
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (document.startViewTransition && !calm) document.startViewTransition(apply);
        else apply();
    }, []);

    const value = useMemo(() => ({ palette, setPalette }), [palette, setPalette]);
    return <ThemeContext value={value}>{children}</ThemeContext>;
}

export const useTheme = () => useContext(ThemeContext);
