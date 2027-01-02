import { useEffect, useRef, type PointerEvent } from 'react';
import portrait from '../assets/portrait.webp';
import { gradientRamp, prefersReducedMotion, readGradient, useCanvas } from '../hooks/useCanvas';
import { useTheme } from '../hooks/useTheme';

const CELL = 8;
const TONES = 40;

interface Dot {
    x: number;
    y: number;
    size: number;
    tone: number;
    body: boolean;
}

/**
 * The portrait and its own point cloud. A scan line sweeps across: photo on one side,
 * LiDAR-style depth dots on the other. The pointer can take over the scan line.
 */
export default function ScanPortrait() {
    const frame = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const photo = useRef<HTMLImageElement>(null);
    const { palette } = useTheme();
    const dots = useRef<Dot[]>([]);
    const colours = useRef<string[]>([]);
    const size = useRef({ width: 0, height: 0 });
    const scan = useRef({ at: 1, target: 0.7, heldUntil: 0 });

    /** Samples the cut-out: opaque pixels become near dots, the rest a faint wall and floor. */
    const sample = (width: number, height: number) => {
        size.current = { width, height };
        const image = photo.current;
        if (!image?.naturalWidth || !width) return;

        const columns = Math.ceil(width / CELL);
        const rows = Math.ceil(height / CELL);
        const small = document.createElement('canvas');
        small.width = columns;
        small.height = rows;
        const context = small.getContext('2d', { willReadFrequently: true })!;
        const box = image.getBoundingClientRect();
        const origin = frame.current!.getBoundingClientRect();
        context.drawImage(image, (box.left - origin.left) / CELL, (box.top - origin.top) / CELL, box.width / CELL, box.height / CELL);
        const { data } = context.getImageData(0, 0, columns, rows);

        const next: Dot[] = [];
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
                const i = (row * columns + column) * 4;
                const body = data[i + 3] > 140;
                const light = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
                const floor = Math.max(0, row / rows - 0.62);
                next.push({
                    x: (column + 0.5) * CELL,
                    y: (row + 0.5) * CELL,
                    size: body ? 1 + Math.sqrt(light) * 3.1 : 0.7 + floor * 1.6,
                    tone: Math.round((body ? 0.22 + light * 0.95 : floor * 0.6) * (TONES - 1)),
                    body,
                });
            }
        }
        dots.current = next;
    };

    useEffect(() => {
        colours.current = gradientRamp(readGradient(), TONES);
    }, [palette]);

    useCanvas(canvas, {
        resize: (width, height) => {
            colours.current = gradientRamp(readGradient(), TONES);
            sample(width, height);
        },
        draw: (context, time) => {
            const { width, height } = size.current;
            const line = scan.current;
            if (prefersReducedMotion()) line.at = 0.62;
            else {
                if (time > line.heldUntil) line.target = 0.72 + 0.34 * Math.sin(time / 2600);
                line.at += (line.target - line.at) * 0.09;
            }
            const edge = line.at * width;

            for (const dot of dots.current) {
                const behind = dot.x > edge;
                if (dot.body && !behind) continue;
                const near = Math.max(0, 1 - Math.abs(dot.x - edge) / 46);
                const ripple = dot.body ? 0 : 0.35 * Math.sin(dot.x * 0.03 + dot.y * 0.02 + time / 900);
                context.globalAlpha = dot.body ? 1 : 0.34 + near * 0.5;
                context.fillStyle = colours.current[Math.min(TONES - 1, dot.tone + Math.round(near * 12))];
                context.beginPath();
                context.arc(dot.x, dot.y, Math.max(0.4, dot.size + near * 1.3 + ripple), 0, Math.PI * 2);
                context.fill();
            }
            context.globalAlpha = 1;

            if (edge < width - 1) {
                const glow = context.createLinearGradient(0, 0, 0, height);
                glow.addColorStop(0, 'transparent');
                glow.addColorStop(0.5, colours.current[TONES - 1]);
                glow.addColorStop(1, 'transparent');
                context.fillStyle = glow;
                context.fillRect(edge - 1, 0, 2, height);
            }
            if (photo.current) {
                const box = photo.current.getBoundingClientRect();
                const left = box.left - frame.current!.getBoundingClientRect().left;
                photo.current.style.clipPath = `inset(0 ${Math.max(0, box.width - (edge - left))}px 0 0)`;
            }
        },
    }, palette.id);

    const follow = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        const box = event.currentTarget.getBoundingClientRect();
        scan.current.target = (event.clientX - box.left) / box.width;
        scan.current.heldUntil = performance.now() + 1600;
    };

    return (
        <div
            ref={frame}
            onPointerMove={follow}
            className="gradient-border relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,var(--raised),var(--bg)_78%)] shadow-lift"
        >
            <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
            <img
                ref={photo}
                src={portrait}
                alt="Nikunj Prajapati"
                width={919}
                height={1000}
                fetchPriority="high"
                onLoad={() => sample(size.current.width, size.current.height)}
                className="absolute bottom-0 left-1/2 h-auto w-[104%] max-w-none -translate-x-1/2"
            />
        </div>
    );
}
