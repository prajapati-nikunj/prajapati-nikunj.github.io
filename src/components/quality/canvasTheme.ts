import { gradientRamp, readGradient } from '../../hooks/useCanvas';

/** Amber red that reads on every theme. Used for threats, leaks and bugs. */
export const ALERT = '#f0593e';
export const TAU = Math.PI * 2;

/** Steady pseudo-random numbers from 0 to 1. */
export const noise = (seed: number) => {
    const value = Math.sin(seed * 127.1) * 43758.5453;
    return value - Math.floor(value);
};

export const emptyTheme = { ink: '', muted: '', family: '', ramp: [] as string[] };

export function readTheme(element: Element) {
    const style = getComputedStyle(document.documentElement);
    return {
        ink: style.getPropertyValue('--ink').trim(),
        muted: style.getPropertyValue('--muted').trim(),
        family: getComputedStyle(element).fontFamily,
        ramp: gradientRamp(readGradient(), 8),
    };
}
