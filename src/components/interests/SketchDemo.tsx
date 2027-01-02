import { useRef, useState, type PointerEvent } from 'react';
import { clamp } from '../galaxy/art';
import { example, recognise, shapeNames, type Guess, type Point } from './shapes';

const [WIDTH, HEIGHT] = [600, 340];
const sample = (index: number) => example(shapeNames[index % shapeNames.length], WIDTH, HEIGHT);

/** Draw a shape and a small classifier names it, in this page and without a server. */
export default function SketchDemo() {
    const [next, setNext] = useState(1);
    const [stroke, setStroke] = useState<Point[]>(() => sample(0));
    const [guess, setGuess] = useState<Guess | null>(() => recognise(stroke));
    const drawing = useRef(false);

    const at = (event: PointerEvent<SVGSVGElement>): Point => {
        const box = event.currentTarget.getBoundingClientRect();
        return { x: clamp((event.clientX - box.left) / box.width) * WIDTH, y: clamp((event.clientY - box.top) / box.height) * HEIGHT };
    };
    const finish = () => {
        if (!drawing.current) return;
        drawing.current = false;
        setGuess(recognise(stroke));
    };
    const drawExample = () => {
        const points = sample(next);
        setNext(next + 1);
        setStroke(points);
        setGuess(recognise(points));
    };

    return (
        <div className="grid h-full content-between gap-5 p-5 sm:p-8">
            <div className="relative overflow-hidden rounded-control border border-line-strong bg-bg">
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    aria-hidden
                    className="block aspect-[600/340] w-full cursor-crosshair touch-none"
                    onPointerDown={(event) => {
                        event.currentTarget.setPointerCapture(event.pointerId);
                        drawing.current = true;
                        setStroke([at(event)]);
                        setGuess(null);
                    }}
                    onPointerMove={(event) => {
                        if (!drawing.current) return;
                        const point = at(event);
                        setStroke((points) => [...points, point]);
                    }}
                    onPointerUp={finish}
                    onPointerCancel={finish}
                >
                    <polyline points={stroke.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p aria-live="polite" className="text-card font-medium">{guess ? (guess.name ? `That is a ${guess.name.toLowerCase()}.` : 'Not sure. Try one clear shape.') : 'Draw a circle, box, triangle or line.'}</p>
                <button type="button" onClick={drawExample} className="min-h-11 rounded-control border border-line-strong px-4 font-medium transition-colors hover:border-accent">Draw one for me</button>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 sm:gap-x-5">
                {shapeNames.map((name) => {
                    const score = guess?.scores[name] ?? 0;
                    return (
                        <div key={name}>
                            <div className="flex justify-between text-sm">
                                <dt>{name}</dt>
                                <dd className="text-muted tabular-nums">{Math.round(score * 100)}%</dd>
                            </div>
                            <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                                <div className="h-full origin-left rounded-full bg-accent transition-transform duration-500" style={{ transform: `scaleX(${score})` }} />
                            </div>
                        </div>
                    );
                })}
            </dl>
        </div>
    );
}
