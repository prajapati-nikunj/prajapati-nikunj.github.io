import { useId, useRef, useState } from 'react';
import { audiences } from '../../data/portfolio';
import { prefersReducedMotion, useCanvas } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { ALERT, TAU, emptyTheme, noise, readTheme } from './canvasTheme';

/** Dots on screen for each audience. A feeling for the growth, not a count. */
const dots = [14, 130, 760, 2400];
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Drag from a thousand people to a billion and see what starts to matter. */
export default function ScaleDemo() {
    const ref = useRef<HTMLCanvasElement>(null);
    const [level, setLevel] = useState(0);
    const slider = useId();
    const { palette } = useTheme();
    const size = useRef({ width: 0, height: 0 });
    const theme = useRef(emptyTheme);
    const shown = useRef(dots[0]);
    const still = prefersReducedMotion();

    useCanvas(ref, {
        resize: (width, height) => {
            size.current = { width, height };
            theme.current = readTheme(ref.current!);
        },
        draw: (context, time) => {
            const { width, height } = size.current;
            const { ramp } = theme.current;
            shown.current = still ? dots[level] : shown.current + (dots[level] - shown.current) * 0.09;
            const count = Math.round(shown.current);
            const reach = Math.hypot(width, height) / 2;
            const spacing = Math.max(reach / Math.sqrt(dots[3]), 17 - Math.log10(count) * 4.2);
            const dot = Math.max(1.5, spacing * 0.27);
            for (let i = 0; i < count; i++) {
                const from = spacing * Math.sqrt(i + 0.5);
                const angle = i * GOLDEN + (still ? 0 : time / 60000);
                const x = width / 2 + Math.cos(angle) * from;
                const y = height / 2 + Math.sin(angle) * from;
                if (x < -4 || y < -4 || x > width + 4 || y > height + 4) continue;
                // The rare bug is always there. Only a large enough crowd lets you see it.
                const bug = level === 3 && noise(i + 9) > 0.994;
                context.globalAlpha = bug ? 1 : 0.35 + 0.6 * noise(i);
                context.fillStyle = bug ? ALERT : ramp[Math.min(7, Math.floor((from / reach) * 8))];
                context.beginPath();
                context.arc(x, y, bug ? dot * 2.1 : dot, 0, TAU);
                context.fill();
            }
            context.globalAlpha = 1;
        },
    }, still ? `${palette.id}-${level}` : palette.id);

    const audience = audiences[level];
    return (
        <div>
            <canvas ref={ref} aria-hidden className="h-[212px] w-full" />
            <div className="border-t border-line px-6 py-4">
                <label htmlFor={slider} className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-base text-muted">People using it</span>
                    <span className="font-display text-card font-semibold tracking-tight">{audience.size}</span>
                </label>
                <input id={slider} type="range" min={0} max={audiences.length - 1} step={1} value={level} aria-valuetext={`${audience.size}. ${audience.text}`} onChange={(event) => setLevel(Number(event.target.value))} className="h-11 w-full accent-(--accent)" />
                <p className="min-h-[3.2em] text-muted">{audience.text}</p>
            </div>
        </div>
    );
}
