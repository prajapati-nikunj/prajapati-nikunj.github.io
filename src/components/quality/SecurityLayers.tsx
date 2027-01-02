import { useRef } from 'react';
import { useCanvas } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { ALERT, TAU, emptyTheme, noise, readTheme } from './canvasTheme';

/** From the outside in. */
const layers = ['Cloud', 'Network', 'App', 'Device'];
const THREATS = 15;
/** Most threats stop at the first layer. A few get further. None reaches the data. */
const stopsAt = (seed: number) => [0, 0, 0, 0, 1, 1, 1, 2, 2, 3][Math.floor(noise(seed) * 10)];

export default function SecurityLayers() {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const size = useRef({ width: 0, height: 0 });
    const theme = useRef(emptyTheme);

    useCanvas(ref, {
        smooth: true,
        resize: (width, height) => {
            size.current = { width, height };
            theme.current = readTheme(ref.current!);
        },
        draw: (context, time) => {
            const { width, height } = size.current;
            const { ink, family, ramp } = theme.current;
            const x = width / 2;
            const y = height / 2;
            const outer = Math.min(width, height) / 2 - 24;
            const radius = (layer: number) => outer * (1 - layer * 0.205);
            context.lineCap = 'round';

            layers.forEach((_, layer) => {
                context.globalAlpha = 0.07;
                context.fillStyle = ramp[layer * 2];
                context.beginPath();
                context.arc(x, y, radius(layer), 0, TAU);
                context.fill();
                context.globalAlpha = 0.85;
                context.strokeStyle = ramp[layer * 2];
                context.lineWidth = 2;
                const turn = (time / (9000 + layer * 3500)) * (layer % 2 ? -1 : 1);
                for (let part = 0; part < 3; part++) {
                    context.beginPath();
                    context.arc(x, y, radius(layer), turn + (part * TAU) / 3, turn + (part * TAU) / 3 + 1.75);
                    context.stroke();
                }
            });

            for (let i = 0; i < THREATS; i++) {
                const clock = time / (3400 + noise(i) * 2200) + noise(i + 20);
                const cycle = Math.floor(clock);
                const progress = clock - cycle;
                const seed = i * 31 + cycle;
                const angle = noise(seed + 5) * TAU;
                const stop = radius(stopsAt(seed));
                const start = Math.max(width, height) * 0.62;
                const travel = Math.min(1, progress / 0.74);
                const at = start + (stop + 5 - start) * travel;
                const [dx, dy] = [Math.cos(angle), Math.sin(angle)];

                if (progress < 0.74) {
                    const trail = context.createLinearGradient(x + dx * at, y + dy * at, x + dx * (at + 34), y + dy * (at + 34));
                    trail.addColorStop(0, ALERT);
                    trail.addColorStop(1, 'transparent');
                    context.globalAlpha = 0.9;
                    context.strokeStyle = trail;
                    context.lineWidth = 2.4;
                    context.beginPath();
                    context.moveTo(x + dx * at, y + dy * at);
                    context.lineTo(x + dx * (at + 34), y + dy * (at + 34));
                    context.stroke();
                } else {
                    // The layer lights up where it was hit.
                    const fade = 1 - (progress - 0.74) / 0.26;
                    context.globalAlpha = fade;
                    context.strokeStyle = ink;
                    context.lineWidth = 1 + fade * 4;
                    context.beginPath();
                    context.arc(x, y, stop, angle - 0.28 * (1.4 - fade), angle + 0.28 * (1.4 - fade));
                    context.stroke();
                }
            }

            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.font = `600 13px ${family}`;
            layers.forEach((name, layer) => {
                context.globalAlpha = 1;
                context.fillStyle = ink;
                context.fillText(name, x, y - radius(layer) + outer * 0.103);
            });

            // The data in the middle, behind a lock.
            const unit = outer * 0.085;
            context.fillStyle = ramp[7];
            context.strokeStyle = ramp[7];
            context.lineWidth = unit * 0.42;
            context.beginPath();
            context.roundRect(x - unit * 1.25, y - unit * 0.1, unit * 2.5, unit * 1.9, unit * 0.4);
            context.fill();
            context.beginPath();
            context.arc(x, y - unit * 0.2, unit * 0.78, Math.PI, 0);
            context.stroke();
            context.globalAlpha = 1;
        },
    }, palette.id);

    return <canvas ref={ref} role="img" aria-label="Threats stopped by four layers: cloud, network, app and device. None reaches the data." className="h-[360px] w-full" />;
}
