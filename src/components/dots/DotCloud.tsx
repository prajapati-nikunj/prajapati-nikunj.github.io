import { useRef, useState, type RefObject } from 'react';
import { gradientRamp, prefersReducedMotion, readGradient, useCanvas } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { TAU, clamp, ease, mix } from '../galaxy/art';
import { DOTS, swell, type Shape } from './shape';

const TONES = 24;
/** Steps of brightness. Dots that share a step and a colour are filled together, which is much less work. */
const LIGHTS = 6;
/** Seconds to go from one shape to the next, and how much of that the last dots wait. */
const MORPH = 1.7;
const WAIT = 0.4;
const CAMERA = 3.4;

/** Where the pointer is over the cloud, in pixels. Null when it is somewhere else. */
export type Pointer = { x: number; y: number } | null;

interface DotCloudProps {
    /** Keep the same object for the same shape: a new one makes the dots fly again. */
    shape: Shape;
    pointer: RefObject<Pointer>;
    /** Stops every movement, after someone pressed pause. */
    frozen: boolean;
    className?: string;
}

const shortWay = (angle: number) => angle - Math.round(angle / TAU) * TAU;

/** The dots of the portrait on the first screen, free to become something else. */
export default function DotCloud({ shape, pointer, frozen, className = '' }: DotCloudProps) {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const [still] = useState(prefersReducedMotion);
    const colours = useRef<string[]>([]);
    const view = useRef({ width: 0, height: 0, last: 0, clock: 0, goal: shape, morph: 0, yaw: 0.4, pitch: shape.pitch, push: 0, x: 0, y: 0, leanX: 0, leanY: 0 });
    /** Where each dot is, and where it was when the shape last changed. They begin scattered around the picture. */
    const dots = useRef<{ now: Float32Array; from: Float32Array; stray: Float32Array } | null>(null);
    if (!dots.current) {
        const stray = Float32Array.from({ length: DOTS * 3 }, () => Math.random() * 2 - 1);
        const from = stray.map((value) => value * 2.1);
        dots.current = { now: from.slice(), from, stray };
    }

    useCanvas(ref, {
        smooth: true,
        resize: (width, height) => {
            Object.assign(view.current, { width, height });
            colours.current = gradientRamp(readGradient(), TONES);
        },
        draw: (context, time) => {
            const v = view.current;
            const { now, from, stray } = dots.current!;
            if (!v.width) return;
            const seconds = clamp((time - v.last) / 1000, 0, 0.05);
            v.last = time;
            if (!frozen && !still) v.clock += seconds;

            if (v.goal !== shape) {
                v.goal = shape;
                v.morph = 0;
                from.set(now);
            }
            // They gather once someone can see it.
            if (still) v.morph = 1;
            else if (v.morph > 0 || ref.current!.getBoundingClientRect().top < window.innerHeight * 0.65) v.morph = Math.min(1, v.morph + seconds / MORPH);

            const { places, spins, pitch, waves } = shape;
            const goalYaw = spins ? v.clock * 0.32 + 0.6 : Math.sin(v.clock * 0.55) * (waves ? 0.22 : 0.42);
            const follow = still ? 1 : 1 - Math.exp(-seconds * 3);
            v.yaw += shortWay(goalYaw - v.yaw) * follow;
            v.pitch = mix(v.pitch, pitch, follow);

            // The pointer leans the shape a little, and parts the dots around it.
            const hand = still ? null : pointer.current;
            v.push = mix(v.push, hand ? 1 : 0, 1 - Math.exp(-seconds * 6));
            if (hand) Object.assign(v, { x: hand.x, y: hand.y });
            v.leanX = mix(v.leanX, hand ? (hand.x / v.width - 0.5) * 0.5 : 0, follow);
            v.leanY = mix(v.leanY, hand ? (hand.y / v.height - 0.5) * -0.35 : 0, follow);

            const [cosY, sinY] = [Math.cos(v.yaw + v.leanX), Math.sin(v.yaw + v.leanX)];
            const [cosX, sinX] = [Math.cos(v.pitch + v.leanY), Math.sin(v.pitch + v.leanY)];
            const reach = Math.min(v.width * 0.37, v.height * 0.4);
            const thick = clamp(reach / 250, 0.62, 1.15);

            const groups: (Path2D | undefined)[] = [];
            for (let i = 0; i < DOTS; i++) {
                const at = i * 3;
                const late = (stray[at] + 1) / 2;
                const gone = ease(clamp(v.morph * (1 + WAIT) - late * WAIT));
                // Dots take a small detour on the way, which makes the change look like a flock.
                const detour = Math.sin(gone * Math.PI) * 0.34;
                const lift = waves ? swell(places[at], places[at + 2], v.clock) : 0;
                const x = (now[at] = mix(from[at], places[at], gone) + stray[at + 1] * detour);
                const y = (now[at + 1] = mix(from[at + 1], places[at + 1] + lift, gone) + stray[at + 2] * detour);
                const z = (now[at + 2] = mix(from[at + 2], places[at + 2], gone) + stray[at] * detour);

                const side = x * cosY + z * sinY;
                const deep = z * cosY - x * sinY;
                const high = y * cosX - deep * sinX;
                const far = deep * cosX + y * sinX;
                const scale = CAMERA / (CAMERA - far);
                let left = v.width / 2 + side * scale * reach;
                let top = v.height / 2 + high * scale * reach;
                let near = 0;
                if (v.push > 0.01) {
                    const [dx, dy] = [left - v.x, top - v.y];
                    const apart = Math.hypot(dx, dy) || 1;
                    near = clamp(1 - apart / 110) * v.push;
                    left += (dx / apart) * near * 34;
                    top += (dy / apart) * near * 34;
                }

                // Nearer dots are larger and brighter.
                const front = clamp((far + 1) / 2);
                const tone = Math.round(clamp(0.36 + side * 0.42 + front * 0.26 + near * 0.3) * (TONES - 1));
                const size = (1 + front * 2.1 + near * 1.2) * thick;
                const group = (groups[Math.round(front * (LIGHTS - 1)) * TONES + tone] ??= new Path2D());
                group.moveTo(left + size, top);
                group.arc(left, top, size, 0, TAU);
            }
            // From the faintest, which are the farthest, to the brightest
            groups.forEach((group, i) => {
                context.globalAlpha = 0.3 + (Math.floor(i / TONES) / (LIGHTS - 1)) * 0.7;
                context.fillStyle = colours.current[i % TONES];
                context.fill(group!);
            });
            context.globalAlpha = 1;
        },
    }, still ? `${palette.id}-${shape.name}` : palette.id);

    // The name and the line beside it say the same, so the picture is hidden from screen readers.
    return <canvas ref={ref} aria-hidden className={className} />;
}
