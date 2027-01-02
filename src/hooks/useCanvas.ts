import { useEffect, useRef, type RefObject } from 'react';

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads the current palette's gradient stops as RGB triples. */
export function readGradient(): number[][] {
    const style = getComputedStyle(document.documentElement);
    return ['--g1', '--g2', '--g3'].map((name) => {
        const hex = style.getPropertyValue(name).trim();
        return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    });
}

/** Evenly spaced colours along the gradient, ready to use as fillStyle. */
export function gradientRamp(stops: number[][], steps: number): string[] {
    return Array.from({ length: steps }, (_, i) => {
        const at = (i / (steps - 1)) * (stops.length - 1);
        const from = Math.min(Math.floor(at), stops.length - 2);
        const mix = stops[from].map((v, c) => Math.round(v + (stops[from + 1][c] - v) * (at - from)));
        return `rgb(${mix.join(' ')})`;
    });
}

interface Scene {
    /** Draw on every screen refresh instead of 30 times a second. */
    smooth?: boolean;
    /** True while the picture would come out the same again, so it can be left as it is. */
    idle?: () => boolean;
    resize: (width: number, height: number) => void;
    draw: (context: CanvasRenderingContext2D, time: number) => void;
}

/** Runs a canvas scene only while it is visible. With reduced motion it draws a single still frame. */
export function useCanvas(ref: RefObject<HTMLCanvasElement | null>, scene: Scene, key: unknown) {
    const latest = useRef(scene);
    latest.current = scene;

    useEffect(() => {
        const canvas = ref.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) return;

        const still = prefersReducedMotion();
        let frame = 0;
        let last = 0;
        let visible = false;

        const paint = (time: number) => {
            context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
            latest.current.draw(context, time);
        };
        const loop = (time: number) => {
            frame = 0;
            // 30 frames a second is plenty for slow scenes and halves the work on 60 Hz screens.
            if ((latest.current.smooth || time - last > 30) && !latest.current.idle?.()) {
                last = time;
                paint(time);
            }
            if (visible && !still) frame = requestAnimationFrame(loop);
        };
        const resize = () => {
            const scale = Math.min(window.devicePixelRatio, 2);
            canvas.width = canvas.clientWidth * scale;
            canvas.height = canvas.clientHeight * scale;
            context.setTransform(scale, 0, 0, scale, 0, 0);
            latest.current.resize(canvas.clientWidth, canvas.clientHeight);
            paint(performance.now());
        };

        const sizes = new ResizeObserver(resize);
        sizes.observe(canvas);
        const views = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible && !frame && !still) frame = requestAnimationFrame(loop);
        });
        views.observe(canvas);
        return () => {
            cancelAnimationFrame(frame);
            sizes.disconnect();
            views.disconnect();
        };
    }, [ref, key]);
}
