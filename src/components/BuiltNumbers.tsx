import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { gradientRamp, prefersReducedMotion, readGradient, useCanvas } from '../hooks/useCanvas';
import { useTheme } from '../hooks/useTheme';
import { TAU, clamp, mix } from './galaxy/art';

const TONES = 32;
/** Seconds: one number after the other, from its lowest row to its highest, and one dot's own flight. */
const NEXT = 0.38;
const CLIMB = 1.1;
const FLIGHT = 0.85;
/** How long a dot glows after it lands. */
const GLOW = 0.5;
/** How much of a cell has to be covered for it to become a dot. */
const ENOUGH = 0.36;

interface Dot {
    /** Its place in the number. */
    x: number;
    y: number;
    size: number;
    /** Its place in the mess, as a part of the width and the height. */
    strayX: number;
    strayY: number;
    /** When it sets off, in seconds after its number begins. */
    wait: number;
    number: number;
    phase: number;
}

interface BuiltNumbersProps {
    items: { value: string; label: string }[];
}

/** Lands a little too far and settles, like something being set down. */
const settle = (at: number) => 1 + 2.1 * (at - 1) ** 3 + 1.1 * (at - 1) ** 2;

/**
 * Large numbers made of dots. They start as a mess across the whole row and build themselves from the ground up.
 * The real text lies under the canvas without a colour, so it can be read aloud, selected and measured.
 */
export default function BuiltNumbers({ items }: BuiltNumbersProps) {
    const frame = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const [still] = useState(prefersReducedMotion);
    const dots = useRef<Dot[]>([]);
    const colours = useRef<string[]>([]);
    const view = useRef({ width: 0, height: 0, last: 0, clock: 0, ink: '', push: 0, x: 0, y: 0, hand: false });
    /** When each number begins, on the scene's own clock. Infinity while nobody can see it. */
    const begins = useRef(items.map(() => (still ? -99 : Infinity)));

    /** Reads the numbers off the page as they are set there, and turns every cell with ink in it into a dot. */
    const sample = () => {
        const area = canvas.current!.getBoundingClientRect();
        if (!area.width) return;
        dots.current = [...frame.current!.querySelectorAll('dd')].flatMap((element, number) => {
            const box = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            const cell = clamp(parseFloat(style.fontSize) / 22, 2.2, 6.2);
            const [columns, rows] = [Math.ceil(box.width / cell) + 2, Math.ceil(box.height / cell) + 4];
            const small = document.createElement('canvas');
            small.width = columns;
            small.height = rows;
            const context = small.getContext('2d', { willReadFrequently: true })!;
            context.scale(1 / cell, 1 / cell);
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            context.textBaseline = 'middle';
            context.fillText(element.textContent!, cell, box.height / 2 + cell * 2);
            const { data } = context.getImageData(0, 0, columns, rows);

            const inkAt = (row: number, column: number) => (data[(row * columns + column) * 4 + 3] ?? 0) / 255;

            const list: Dot[] = [];
            for (let row = 0; row < rows; row++) {
                for (let column = 0; column < columns; column++) {
                    const ink = inkAt(row, column);
                    // A round edge can leave one dot standing alone, which looks like a mistake.
                    const around = [inkAt(row - 1, column), inkAt(row + 1, column), inkAt(row, column - 1), inkAt(row, column + 1)];
                    if (ink < ENOUGH || around.filter((next) => next >= ENOUGH).length < 2) continue;
                    list.push({
                        x: box.left - area.left + (column - 0.5) * cell,
                        y: box.top - area.top + (row - 1.5) * cell,
                        size: cell * (0.25 + ink * 0.17),
                        strayX: Math.random(), strayY: Math.random(),
                        wait: (1 - row / rows) * CLIMB + Math.random() * 0.22,
                        number, phase: Math.random() * TAU,
                    });
                }
            }
            return list;
        });
    };

    useCanvas(canvas, {
        smooth: true,
        idle: () => !view.current.hand && view.current.push < 0.01 && view.current.clock > Math.max(...begins.current) + CLIMB + 0.3 + FLIGHT + GLOW,
        resize: (width, height) => {
            Object.assign(view.current, { width, height, ink: getComputedStyle(document.documentElement).getPropertyValue('--ink') });
            colours.current = gradientRamp(readGradient(), TONES);
            sample();
        },
        draw: (context, time) => {
            const v = view.current;
            const seconds = clamp((time - v.last) / 1000, 0, 0.05);
            v.last = time;
            v.clock += seconds;
            if (begins.current[0] === Infinity && canvas.current!.getBoundingClientRect().top < window.innerHeight * 0.62) {
                begins.current = items.map((_, i) => v.clock + 0.25 + i * NEXT);
            }
            v.push = mix(v.push, v.hand ? 1 : 0, 1 - Math.exp(-seconds * 7));

            for (const dot of dots.current) {
                const since = v.clock - begins.current[dot.number] - dot.wait;
                const at = clamp(since / FLIGHT);
                const placed = at === 1 ? 1 : at && settle(at);
                // In the mess every dot drifts a little.
                const loose = 1 - at;
                let x = mix(dot.strayX * v.width + Math.sin(v.clock * 0.7 + dot.phase) * 14, dot.x, placed);
                let y = mix(dot.strayY * v.height + Math.cos(v.clock * 0.6 + dot.phase * 2) * 12, dot.y, placed);
                let near = 0;
                if (v.push > 0.01) {
                    const [dx, dy] = [x - v.x, y - v.y];
                    const apart = Math.hypot(dx, dy) || 1;
                    near = clamp(1 - apart / 90) * v.push;
                    x += (dx / apart) * near * 30;
                    y += (dy / apart) * near * 30;
                }
                const glow = at === 1 ? clamp(1 - (since - FLIGHT) / GLOW) : 0;
                const size = dot.size * (1 - loose * 0.45) * (1 + glow * 0.3);

                context.globalAlpha = mix(0.38, 1, at);
                context.fillStyle = colours.current[Math.round(clamp(dot.x / v.width + near * 0.25) * (TONES - 1))];
                context.beginPath();
                context.arc(x, y, size, 0, TAU);
                context.fill();
                if (!glow) continue;
                context.globalAlpha = glow * 0.85;
                context.fillStyle = v.ink;
                context.fill();
            }
            context.globalAlpha = 1;
        },
    }, palette.id);

    // The shapes come from the theme's own font, so read them again once it has arrived.
    useEffect(() => {
        let current = true;
        void document.fonts.ready.then(() => {
            if (!current || !canvas.current) return;
            sample();
            // A still picture is drawn once, and a change of size is what draws it again.
            if (still) window.dispatchEvent(new Event('resize'));
        });
        return () => {
            current = false;
        };
    });

    const at = (event: PointerEvent<HTMLDivElement>) => {
        const box = canvas.current!.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    /** A click knocks the nearest number down, and it builds itself again. */
    const knock = (event: PointerEvent<HTMLDivElement>) => {
        if (still || begins.current[0] === Infinity) return;
        const boxes = [...frame.current!.querySelectorAll('dd')].map((element) => element.getBoundingClientRect());
        const hit = boxes.findIndex((box) => event.clientX > box.left && event.clientX < box.right && event.clientY > box.top && event.clientY < box.bottom);
        if (hit >= 0) begins.current[hit] = view.current.clock + 0.35;
    };

    return (
        <div
            ref={frame}
            className="relative"
            onPointerMove={(event) => event.pointerType === 'mouse' && Object.assign(view.current, at(event), { hand: true })}
            onPointerLeave={() => (view.current.hand = false)}
            onPointerDown={knock}
        >
            <dl className="grid grid-cols-2 gap-3 lg:flex lg:gap-4">
                {items.map(({ value, label }) => (
                    <div key={label} className="flex flex-col-reverse justify-end rounded-3xl border border-line bg-surface p-3.5 transition-colors duration-300 hover:border-accent sm:p-7 lg:grow">
                        <dt className="mt-3 max-w-[19ch] text-base leading-snug text-balance text-muted sm:mt-5">{label}</dt>
                        <dd className="w-max font-display text-[min(9.9vw,5rem)] leading-none font-bold text-transparent lg:text-[min(6.2vw,5rem)]">{value}</dd>
                    </div>
                ))}
            </dl>
            {/* Larger than the row, so that the mess has room. */}
            <canvas ref={canvas} aria-hidden className="pointer-events-none absolute -inset-x-(--edge) -inset-y-16 h-[calc(100%+8rem)] w-[calc(100%+2*var(--edge))]" />
        </div>
    );
}
