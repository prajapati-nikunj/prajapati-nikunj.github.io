import { useRef, useState } from 'react';
import { prefersReducedMotion, useCanvas } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { clamp } from '../galaxy/art';
import PlayToggle from '../ui/PlayToggle';

/** Readings kept, and how many of them fit in the picture. The older ones let the filter settle out of sight. */
const KEPT = 420;
const SHOWN = 260;
const PER_SECOND = 60;

/** A slow breath, from 0 to 1. */
const breath = (seconds: number) => 0.5 + Math.sin(seconds * 1.5) * 0.27 + Math.sin(seconds * 0.6) * 0.06;
/** What a cheap sensor makes of it: constant jitter, and now and then a wild reading. */
const measure = (truth: number) => truth + (Math.random() - 0.5) * 0.2 + (Math.random() < 0.025 ? (Math.random() - 0.5) * 0.7 : 0);

/** A one-dimensional Kalman filter. `doubt` is how noisy it believes the sensor to be. */
function kalman(readings: number[], doubt: number) {
    let value = readings[0];
    let uncertainty = 1;
    return readings.map((reading) => {
        uncertainty += 1;
        const gain = uncertainty / (uncertainty + doubt);
        value += gain * (reading - value);
        uncertainty *= 1 - gain;
        return value;
    });
}

/** Raw readings as dots, and the filter's estimate as a line. The pointer can take over from the breathing. */
export default function SignalDemo() {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const [still] = useState(prefersReducedMotion);
    const [playing, setPlaying] = useState(!still);
    const [smoothing, setSmoothing] = useState(58);
    const readings = useRef<number[]>([]);
    const state = useRef({ width: 0, height: 0, clock: KEPT / PER_SECOND, last: 0, owed: 0, hand: null as number | null, truth: 0.5, line: '', dots: '' });
    if (!readings.current.length) readings.current = Array.from({ length: KEPT }, (_, i) => measure(breath(i / PER_SECOND)));

    useCanvas(ref, {
        smooth: true,
        resize: (width, height) => {
            const canvas = ref.current!;
            Object.assign(state.current, { width, height, line: getComputedStyle(canvas).color, dots: getComputedStyle(canvas.parentElement!).color });
        },
        draw: (context, time) => {
            const s = state.current;
            const seconds = clamp((time - s.last) / 1000, 0, 0.05);
            s.last = time;
            if (playing) {
                s.owed += seconds * PER_SECOND;
                for (; s.owed >= 1; s.owed--) {
                    s.clock += 1 / PER_SECOND;
                    s.truth += ((s.hand ?? breath(s.clock)) - s.truth) * 0.2;
                    readings.current.push(measure(s.truth));
                }
                readings.current.splice(0, readings.current.length - KEPT);
            }
            const from = KEPT - SHOWN;
            const x = (i: number) => ((i - from) / (SHOWN - 1)) * (s.width - 14);
            const y = (value: number) => (1 - clamp(value, 0.02, 0.98)) * s.height;

            context.fillStyle = s.dots;
            context.globalAlpha = 0.34;
            readings.current.forEach((value, i) => {
                if (i >= from) context.fillRect(x(i) - 1.25, y(value) - 1.25, 2.5, 2.5);
            });
            context.globalAlpha = 1;
            context.strokeStyle = context.fillStyle = s.line;
            context.lineWidth = 4;
            context.lineJoin = 'round';
            context.beginPath();
            const estimate = kalman(readings.current, 10 ** (smoothing / 28));
            estimate.forEach((value, i) => i >= from && context.lineTo(x(i), y(value)));
            context.stroke();
            context.beginPath();
            context.arc(x(KEPT - 1), y(estimate[KEPT - 1]), 7, 0, Math.PI * 2);
            context.fill();
        },
    }, still ? `${palette.id}-${smoothing}` : palette.id);

    return (
        <div className="grid h-full content-between gap-5 p-5 sm:p-8">
            <div className="relative overflow-hidden rounded-control border border-line-strong bg-bg">
                <canvas
                    ref={ref}
                    role="img"
                    aria-label="A noisy sensor signal drawn as dots, with a smooth line that follows it."
                    className="block h-[260px] w-full lg:h-[310px] touch-pan-y text-accent"
                    onPointerMove={(event) => {
                        const box = event.currentTarget.getBoundingClientRect();
                        state.current.hand = clamp(1 - (event.clientY - box.top) / box.height, 0.06, 0.94);
                    }}
                    onPointerLeave={() => (state.current.hand = null)}
                    onPointerCancel={() => (state.current.hand = null)}
                />
            </div>
            <div className="flex items-center justify-between gap-4">
                <ul className="flex flex-wrap gap-x-6 gap-y-1 text-base">
                    <li className="flex items-center gap-2.5"><span aria-hidden className="size-1.5 bg-ink/50" /> Raw readings</li>
                    <li className="flex items-center gap-2.5"><span aria-hidden className="h-1 w-5 rounded-full bg-accent" /> Filtered</li>
                </ul>
                {!still && <PlayToggle playing={playing} onToggle={() => setPlaying(!playing)} label="the sensor signal" />}
            </div>
            <label className="block font-medium">
                Smoothing
                <input type="range" min={0} max={100} value={smoothing} onChange={(event) => setSmoothing(Number(event.target.value))} className="mt-2 block h-8 w-full cursor-pointer accent-primary" />
                <span aria-hidden className="flex justify-between text-sm font-normal text-muted"><span>Jumpy, but quick</span><span>Calm, but late</span></span>
            </label>
        </div>
    );
}
