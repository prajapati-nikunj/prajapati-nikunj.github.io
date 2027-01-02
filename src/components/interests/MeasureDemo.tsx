import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clamp } from '../galaxy/art';

/** The picture is 600 by 400. The camera stands at 1.6 m and looks level, so the floor follows simple perspective. */
const [WIDTH, HEIGHT] = [600, 400];
const [EYE, LENS, HORIZON] = [1.6, 380, 60];
const WALL = 5.5;
const FRONT = 1.84;
const SIDE = 4;

/** Metres in the room to a place in the picture. */
const show = (x: number, y: number, z: number) => [WIDTH / 2 + (x * LENS) / z, HORIZON + ((EYE - y) * LENS) / z] as const;
const path = (...corners: [number, number, number][]) => `M${corners.map((corner) => show(...corner).map((v) => v.toFixed(1)).join(' ')).join('L')}`;

/** A point on the floor, in metres: across, and away from the camera. */
interface Spot {
    x: number;
    z: number;
}

const lines = [
    ...Array.from({ length: SIDE * 4 + 1 }, (_, i) => path([i / 2 - SIDE, 0, FRONT - 0.2], [i / 2 - SIDE, 0, WALL])),
    ...Array.from({ length: 8 }, (_, i) => path([-SIDE * 2, 0, WALL - i / 2], [SIDE * 2, 0, WALL - i / 2])),
].join('');

/** A crate to measure: 1.2 m wide, 0.8 m deep and 0.7 m high. */
const [L, R, N, F, T] = [-0.6, 0.6, 3.2, 4, 0.7];
const crate = {
    top: `${path([L, T, N], [R, T, N], [R, T, F], [L, T, F])}Z`,
    front: `${path([L, 0, N], [R, 0, N], [R, T, N], [L, T, N])}Z`,
};

const keep = ({ x, z }: Spot): Spot => {
    const depth = clamp(z, FRONT + 0.06, WALL - 0.05);
    const reach = ((WIDTH / 2 - 26) * depth) / LENS;
    return { x: clamp(x, -reach, reach), z: depth };
};
const moves: Record<string, Spot> = { ArrowLeft: { x: -0.1, z: 0 }, ArrowRight: { x: 0.1, z: 0 }, ArrowUp: { x: 0, z: 0.1 }, ArrowDown: { x: 0, z: -0.1 } };

/** Two points on a floor, and the real distance between them, worked out from the camera's position. */
export default function MeasureDemo() {
    const box = useRef<HTMLDivElement>(null);
    const [ends, setEnds] = useState<Spot[]>([{ x: L, z: N }, { x: R, z: N }]);
    const metres = Math.hypot(ends[0].x - ends[1].x, ends[0].z - ends[1].z);
    const [from, to] = ends.map(({ x, z }) => show(x, 0, z));

    const place = (index: number, spot: Spot) => setEnds((list) => list.map((old, i) => (i === index ? keep(spot) : old)));
    const drag = (index: number) => (event: PointerEvent<HTMLButtonElement>) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const frame = box.current!.getBoundingClientRect();
        const x = ((event.clientX - frame.left) / frame.width) * WIDTH;
        const y = Math.max(HORIZON + 20, ((event.clientY - frame.top) / frame.height) * HEIGHT);
        const z = (EYE * LENS) / (y - HORIZON);
        place(index, { x: ((x - WIDTH / 2) * z) / LENS, z });
    };
    const nudge = (index: number) => (event: KeyboardEvent) => {
        const move = moves[event.key];
        if (!move) return;
        event.preventDefault();
        place(index, { x: ends[index].x + move.x, z: ends[index].z + move.z });
    };

    return (
        <div className="grid h-full content-between">
            <div ref={box} className="relative aspect-3/2 w-full overflow-hidden">
                <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="size-full mask-[linear-gradient(#000_82%,transparent)]" aria-hidden>
                    <rect width={WIDTH} height={show(0, 0, WALL)[1]} fill="var(--raised)" />
                    <path d={lines} stroke="var(--line-strong)" fill="none" />
                    <path d={path([-SIDE * 2, 0, WALL], [SIDE * 2, 0, WALL])} stroke="var(--muted)" />
                    <path d={crate.front} fill="var(--g1)" />
                    <path d={crate.top} fill="var(--g2)" />
                    <path d={`M${from.join(' ')}L${to.join(' ')}`} stroke="var(--bg)" strokeWidth="8" strokeLinecap="round" />
                    <path d={`M${from.join(' ')}L${to.join(' ')}`} stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="1 8" />
                </svg>
                {[from, to].map(([x, y], i) => (
                    <button
                        key={i}
                        type="button"
                        aria-label={`${i ? 'Second' : 'First'} point, ${metres.toFixed(2)} metres apart. Move it with the arrow keys.`}
                        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
                        onPointerMove={drag(i)}
                        onKeyDown={nudge(i)}
                        className="absolute grid size-12 -translate-1/2 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
                        style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%` }}
                    >
                        <span className="size-5 rounded-full border-[5px] border-ink bg-bg shadow-soft" />
                    </button>
                ))}
            </div>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 px-5 pt-4 pb-6 sm:px-8 sm:pb-8">
                <p className="font-display text-[clamp(2.25rem,1.8rem+1.6vw,3.25rem)] leading-none font-semibold tracking-tight tabular-nums">{metres.toFixed(2)} m</p>
                <p className="max-w-[30ch] text-base text-muted">Drag either end. The crate is 1.20 m wide, so you can check me.</p>
            </div>
        </div>
    );
}
