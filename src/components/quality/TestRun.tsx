import { useRef } from 'react';
import { useCanvas, prefersReducedMotion } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { ALERT, emptyTheme, readTheme } from './canvasTheme';

const LOOP_MS = 11000;
const VISITS = 7;
const suites = ['Unit', 'UI automation', 'Regression', 'Memory'];

/** Memory over time, from 0 to 1, while the same screen opens and closes. */
function memory(at: number, leaking: boolean) {
    const visit = at * VISITS;
    const count = Math.floor(visit);
    const within = visit - count;
    const open = within < 0.55 ? Math.min(1, within / 0.12) : Math.max(0, 1 - (within - 0.55) / 0.12);
    return 0.16 + open * 0.2 + (leaking ? ((count + Math.min(1, within / 0.12)) / VISITS) * 0.52 : 0);
}

/** A small profiler: the leak shows as a staircase, and the fix brings every step back down. */
export default function TestRun() {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const size = useRef({ width: 0, height: 0 });
    const theme = useRef(emptyTheme);
    const began = useRef(0);

    useCanvas(ref, {
        smooth: true,
        resize: (width, height) => {
            size.current = { width, height };
            theme.current = readTheme(ref.current!);
        },
        draw: (context, time) => {
            const { width, height } = size.current;
            const { ink, muted, family, ramp } = theme.current;
            began.current ||= time;
            const head = prefersReducedMotion() ? 1 : Math.min(1, ((time - began.current) % LOOP_MS) / (LOOP_MS * 0.86));
            const left = 24;
            const right = width - 24;
            const lane = (width - 48 - 20) / 2;
            const top = 64;
            const bottom = height - 88;

            const text = (label: string, x: number, y: number, colour: string, weight = 500) => {
                context.font = `${weight} 14px ${family}`;
                context.fillStyle = colour;
                context.fillText(label, x, y);
            };
            context.textAlign = 'left';
            context.textBaseline = 'middle';

            [true, false].forEach((leaking, run) => {
                const x = left + run * (lane + 20);
                const progress = Math.max(0, Math.min(1, head * 2 - run));
                const colour = leaking ? ALERT : ramp[6];
                const y = (value: number) => bottom - value * (bottom - top);

                context.globalAlpha = 1;
                text(leaking ? 'Before' : 'After the fix', x, 34, ink, 600);
                context.strokeStyle = ink;
                context.lineWidth = 1;
                for (let line = 0; line <= 4; line++) {
                    context.globalAlpha = 0.1;
                    context.beginPath();
                    context.moveTo(x, y(line / 4));
                    context.lineTo(x + lane, y(line / 4));
                    context.stroke();
                }
                if (!progress) return;

                const steps = Math.max(2, Math.round(progress * 150));
                const trace = () => {
                    context.beginPath();
                    for (let i = 0; i <= steps; i++) {
                        const at = (i / steps) * progress * 0.999;
                        if (i) context.lineTo(x + at * lane, y(memory(at, leaking)));
                        else context.moveTo(x, y(memory(0, leaking)));
                    }
                };
                trace();
                context.lineTo(x + progress * lane, bottom);
                context.lineTo(x, bottom);
                context.globalAlpha = 0.16;
                context.fillStyle = colour;
                context.fill();
                trace();
                context.globalAlpha = 1;
                context.strokeStyle = colour;
                context.lineWidth = 2.4;
                context.lineJoin = 'round';
                context.stroke();

                if (progress < 1) {
                    context.globalAlpha = 0.5;
                    context.strokeStyle = ink;
                    context.lineWidth = 1;
                    context.beginPath();
                    context.moveTo(x + progress * lane, top);
                    context.lineTo(x + progress * lane, bottom);
                    context.stroke();
                }
            });

            // Suites pass one by one while the second run is drawn. Memory waits for the end.
            const cell = (right - left) / suites.length;
            const compact = cell < 140;
            suites.forEach((name, i) => {
                const passed = head > 0.58 + i * 0.13;
                const x = compact ? left + (i % 2) * ((right - left) / 2) : left + i * cell;
                const y = compact ? height - 52 + Math.floor(i / 2) * 26 : height - 38;
                context.globalAlpha = passed ? 1 : 0.4;
                context.strokeStyle = passed ? ramp[6] : muted;
                context.lineWidth = 2.2;
                context.beginPath();
                if (passed) {
                    context.moveTo(x + 1, y);
                    context.lineTo(x + 5, y + 4.5);
                    context.lineTo(x + 13, y - 5);
                } else context.arc(x + 7, y, 5, 0, Math.PI * 2);
                context.stroke();
                context.globalAlpha = 1;
                text(name, x + 21, y, passed ? ink : muted);
            });
        },
    }, palette.id);

    return (
        <figure className="m-0">
            <canvas ref={ref} role="img" aria-label="Memory use before and after fixing a leak. Before, it climbs with every visit to a screen. After, it returns to the same level." className="h-[320px] w-full" />
            <figcaption className="border-t border-line px-6 py-3 text-base text-muted">Memory while one screen opens and closes. An illustration of what I look for.</figcaption>
        </figure>
    );
}
