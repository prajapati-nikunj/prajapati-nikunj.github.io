import { useRef, useState, type PointerEvent } from 'react';
import { gradientRamp, prefersReducedMotion, readGradient, useCanvas } from '../hooks/useCanvas';
import { useTheme } from '../hooks/useTheme';
import { TAU, clamp, ease, mix } from './galaxy/art';

const ROWS = 4;
const TONES = 24;
/** Seconds: how long people keep setting off, how long one walks, and when the visitor lands. */
const ARRIVE = 1.6;
const WALK = 1.5;
const LAND = 3.1;
const DROP = 0.7;
/** Seconds between two waves, how long one jump takes, and how fast a wave travels in pixels a second. */
const PAUSE = 7;
const JUMP = 0.55;
const SPEED = 850;

interface Person {
    x: number;
    /** Where the feet are. */
    y: number;
    size: number;
    row: number;
    wait: number;
    /** Comes in from the left (-1) or the right (1). */
    side: number;
}

/** The same number for the same person every time, so nobody moves when the count changes. */
const chance = (seed: number) => Math.abs(Math.sin(seed * 127.1 + 3.7) * 43758.5453) % 1;

/** One visitor is one person, as far as they fit. They walk in, and then the newest visitor lands in the middle. */
export default function Crowd({ count }: { count: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const [still] = useState(prefersReducedMotion);
    const people = useRef<Person[]>([]);
    const colours = useRef<string[][]>([]);
    const view = useRef({ width: 0, height: 0, size: 0, ink: '', bg: '', font: '', start: still ? -1e6 : Infinity, tap: -1e6, tapX: 0, x: 0, push: 0, hand: false });

    /** How high someone jumps now, from 0 to 1, when a wave left `from` this many seconds ago. */
    const wave = (since: number, from: number, x: number) => {
        const at = (since - Math.abs(x - from) / SPEED) / JUMP;
        return at > 0 && at < 1 ? Math.sin(at * Math.PI) : 0;
    };
    /** Seconds since the last wave set off from the middle. */
    const sinceWave = (seconds: number) => (seconds < LAND + DROP ? -1 : (seconds - LAND - DROP) % PAUSE);

    useCanvas(ref, {
        smooth: true,
        idle: () => {
            const v = view.current;
            const now = performance.now() / 1000;
            const seconds = now - v.start;
            const longest = v.width / SPEED + JUMP + 0.1;
            return seconds > LAND + DROP && !v.hand && v.push < 0.01 && sinceWave(seconds) > longest && now - v.tap > longest;
        },
        resize: (width, height) => {
            // From the theme itself, because the page's own colours are still fading when the theme has just changed.
            const theme = getComputedStyle(document.documentElement);
            const [inkColour, bgColour] = ['--ink', '--bg'].map((name) => theme.getPropertyValue(name).trim());
            const size = clamp(width / 20, 42, 60);
            Object.assign(view.current, { width, height, size, ink: inkColour, bg: bgColour, font: getComputedStyle(document.body).fontFamily });
            const bg = [1, 3, 5].map((i) => parseInt(bgColour.slice(i, i + 2), 16));
            // People further back fade into the page.
            colours.current = Array.from({ length: ROWS }, (_, row) => gradientRamp(readGradient().map((stop) => stop.map((value, c) => mix(bg[c], value, 0.3 + (row / (ROWS - 1)) * 0.7))), TONES));

            const everyone: Person[] = [];
            for (let row = 0; row < ROWS; row++) {
                const tall = size * (0.68 + (row / (ROWS - 1)) * 0.32);
                const step = tall * 0.66;
                for (let i = 0; i * step < width + step; i++) {
                    const seed = row * 400 + i;
                    const x = (i + (row % 2) / 2 + (chance(seed) - 0.5) * 0.35) * step;
                    // Room for the visitor
                    if (row === ROWS - 1 && Math.abs(x - width / 2) < size * 0.72) continue;
                    everyone.push({ x, y: height - 2 - (ROWS - 1 - row) * size * 0.3, size: tall * (0.9 + chance(seed + 0.3) * 0.2), row, wait: chance(seed + 0.6) * ARRIVE, side: x < width / 2 ? -1 : 1 });
                }
            }
            // A small crowd gathers in the middle, and the back row is painted first.
            people.current = everyone
                .sort((a, b) => Math.abs(a.x - width / 2) - Math.abs(b.x - width / 2))
                .slice(0, Math.max(0, count - 1))
                .sort((a, b) => a.row - b.row);
        },
        draw: (context) => {
            const v = view.current;
            const now = performance.now() / 1000;
            if (v.start === Infinity && ref.current!.getBoundingClientRect().bottom < window.innerHeight + 40) v.start = now;
            const seconds = now - v.start;
            if (seconds < 0) return;
            v.push = mix(v.push, v.hand ? 1 : 0, 0.14);
            const middle = v.width / 2;
            const lift = (x: number) => (still ? 0 : Math.max(wave(sinceWave(seconds), middle, x), wave(now - v.tap, v.tapX, x), clamp(1 - Math.abs(x - v.x) / 90) * v.push * 0.8));

            /** Head and shoulders. The thin edge in the page's colour keeps neighbours apart. */
            const person = (x: number, feet: number, size: number, fill: string) => {
                context.fillStyle = fill;
                context.strokeStyle = v.bg;
                context.lineWidth = 2.5;
                context.beginPath();
                context.roundRect(x - size * 0.23, feet - size * 0.62, size * 0.46, size * 0.62, [size * 0.21, size * 0.21, 3, 3]);
                context.stroke();
                context.fill();
                context.beginPath();
                context.arc(x, feet - size * 0.82, size * 0.155, 0, TAU);
                context.stroke();
                context.fill();
            };

            for (const { x, y, size, row, wait, side } of people.current) {
                const at = clamp((seconds - wait) / WALK);
                if (!at) continue;
                const away = 1 - ease(at);
                const here = x + side * away * (v.width * 0.55);
                const bob = at < 1 ? Math.abs(Math.sin((seconds - wait) * 11)) * size * 0.07 : 0;
                person(here, y - bob - lift(x) * size * 0.34, size, colours.current[row][Math.round(clamp(x / v.width) * (TONES - 1))]);
            }

            const fall = clamp((seconds - LAND) / DROP);
            if (!fall) return;
            // Falls, lands and bounces once.
            const high = fall < 0.6 ? 1 - (fall / 0.6) ** 2 : Math.sin(((fall - 0.6) / 0.4) * Math.PI) * 0.09;
            const size = v.size * 1.6;
            const feet = v.height - 2 - high * v.height - lift(middle) * size * 0.3;
            person(middle, feet, size, v.ink);
            context.fillStyle = v.ink;
            context.font = `600 16px ${v.font}`;
            context.textAlign = 'center';
            context.globalAlpha = clamp((seconds - LAND - DROP) * 3);
            context.fillText('You', middle, feet - size * 1.09);
            context.globalAlpha = 1;
        },
    }, `${palette.id}-${count}`);

    const place = (event: PointerEvent<HTMLCanvasElement>) => event.clientX - event.currentTarget.getBoundingClientRect().left;

    return (
        <canvas
            ref={ref}
            aria-hidden
            className="block h-[150px] w-full sm:h-[190px] mask-[linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
            onPointerMove={(event) => event.pointerType === 'mouse' && Object.assign(view.current, { x: place(event), hand: true })}
            onPointerLeave={() => (view.current.hand = false)}
            onPointerDown={(event) => Object.assign(view.current, { tap: performance.now() / 1000, tapX: place(event) })}
        />
    );
}
