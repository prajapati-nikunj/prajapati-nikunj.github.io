import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './useCanvas';

interface Options {
    length: number;
    interval: number;
    start?: number;
    enabled?: boolean;
}

/**
 * Steps through a set of views while it is on screen. Choosing a view stops it,
 * and it never starts by itself for people who prefer less motion.
 */
export function useAutoplay<T extends HTMLElement>({ length, interval, start = 0, enabled = true }: Options) {
    const ref = useRef<T>(null);
    const [index, setIndex] = useState(start);
    const [playing, setPlaying] = useState(() => enabled && !prefersReducedMotion());
    /** True only after someone pressed pause, so that every looping movement can stop too. */
    const [frozen, setFrozen] = useState(false);
    const [visible, setVisible] = useState(false);
    const running = playing && visible;

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const views = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
        views.observe(element);
        return () => views.disconnect();
    }, []);

    useEffect(() => {
        if (!running) return;
        const timer = window.setTimeout(() => setIndex((value) => (value + 1) % length), interval);
        return () => window.clearTimeout(timer);
    }, [running, index, length, interval]);

    const select = useCallback((next: number) => {
        setIndex(next);
        setPlaying(false);
        setFrozen(false);
    }, []);
    const toggle = useCallback(() => {
        setPlaying(!playing);
        setFrozen(playing);
    }, [playing]);

    return { ref, index, select, playing, running, frozen, toggle };
}
