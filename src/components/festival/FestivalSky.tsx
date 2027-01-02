import { useEffect, useRef } from 'react';
import type { FestivalId } from '../../config/festivals';
import { useCanvas } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { playEffect } from '../../lib/sound';
import { scenes, type Scene, type Sky } from './scenes';

const sounds = { christmas: 'puff', newyear: 'crackle', uttarayan: 'whoosh', holi: 'puff', navratri: 'sticks', diwali: 'crackle' } as const;

/** The festival, drawn over the whole window. It never catches a click, but it answers one. */
export default function FestivalSky({ id }: { id: FestivalId }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const sky = useRef<Sky>({ width: 0, height: 0, light: false, scrolled: 0, top: 0 });
    const scene = useRef<Scene | null>(null);
    const last = useRef(0);

    useCanvas(ref, {
        // Not smooth: this covers the whole window on every page visit, so 30 frames a second saves real battery.
        resize: (width, height) => {
            // On phones the height changes while the address bar slides away. That is no reason to start again.
            const keep = scene.current && sky.current.width === width;
            Object.assign(sky.current, { width, height, light: palette.id === 'white', top: window.scrollY });
            if (!keep) scene.current = scenes[id](sky.current);
        },
        draw: (context, time) => {
            const seconds = Math.min(0.05, (time - last.current) / 1000);
            last.current = time;
            sky.current.scrolled = window.scrollY - sky.current.top;
            sky.current.top = window.scrollY;
            scene.current?.draw(context, seconds, time / 1000);
            context.globalAlpha = 1;
        },
    }, palette.id);

    useEffect(() => {
        const poke = (event: PointerEvent) => {
            // The canvases have their own answer to a click, and nobody wants fireworks while typing.
            if (event.target instanceof Element && event.target.closest('canvas, input, textarea')) return;
            scene.current?.poke(event.clientX, event.clientY);
            playEffect(sounds[id]);
        };
        window.addEventListener('pointerdown', poke);
        return () => window.removeEventListener('pointerdown', poke);
    }, [id]);

    return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
