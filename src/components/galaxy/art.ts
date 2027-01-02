import { gradientRamp } from '../../hooks/useCanvas';

/**
 * Everything the galaxy scene draws from. The sun and the planets have their real colours in every theme.
 * The gas, the stars and the stream of light take theirs from the theme.
 */

export const TAU = Math.PI * 2;
const TEXTURE = { width: 384, height: 192 };
/** Extra columns repeated at the right edge, so a globe can turn past the seam. */
const SEAM = 100;

export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const ease = (value: number) => value * value * (3 - 2 * value);
export const mix = (from: number, to: number, at: number) => from + (to - from) * at;
/** Steady pseudo-random numbers, so the sky is the same on every visit. */
export const noise = (seed: number) => {
    const value = Math.sin(seed * 127.1) * 43758.5453;
    return value - Math.floor(value);
};

type Colour = [number, number, number];

export interface Body {
    name: string;
    /** Size in scene units. Closer together than in reality, or Jupiter would hide the rest. */
    size: number;
    /** Its colour from afar: for its glow, its orbit and its rings. */
    tint: string;
    tilt: number;
    /** Distance of every ring, in planet sizes, and how wide each one is. */
    rings?: { at: number[]; width: number };
    /** Puts the colour of one spot on the surface into `out`. `y` runs from -1 in the north to 1 in the south. */
    paint: (out: Colour, x: number, y: number, z: number, turn: number) => void;
}

const colour = (hex: string): Colour => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Colour;
const colours = (...list: string[]) => list.map(colour);
/** A hex colour with some transparency. */
const sheer = (hex: string, alpha: number) => `rgb(${colour(hex).join(' ')} / ${alpha})`;

/** Picks a colour along a scale of them. */
function shade(out: Colour, scale: Colour[], level: number) {
    const at = clamp(level) * (scale.length - 1);
    const from = Math.min(scale.length - 2, Math.floor(at));
    for (let c = 0; c < 3; c++) out[c] = mix(scale[from][c], scale[from + 1][c], at - from);
}
/** Lays one colour over what is already there. */
function cover(out: Colour, over: Colour, amount: number) {
    for (let c = 0; c < 3; c++) out[c] = mix(out[c], over[c], amount);
}
/** 1 in the middle of an oval spot on the surface and 0 outside it. */
const spot = (turn: number, y: number, atTurn: number, atY: number, wide: number, high: number) =>
    clamp((1 - Math.hypot((turn - atTurn) / wide, (y - atY) / high)) * 3);

const WHITE = colour('#ffffff');
const poles = (y: number, from: number) => clamp((Math.abs(y) - from) * 12);

const scales = {
    sun: colours('#e2540a', '#ff9a1a', '#ffcb3a', '#fff0a8'),
    mercury: colours('#3f3a37', '#827a74', '#aea59b', '#ddd4c8'),
    venus: colours('#a5632a', '#d99a48', '#f0cb86', '#fcefcd'),
    sea: colours('#05183f', '#0c4088', '#2a7fc4'),
    land: colours('#2c6a35', '#688a3e', '#b8975a', '#d9c69b'),
    mars: colours('#4f1d10', '#a33d1b', '#d26834', '#f0a670'),
    jupiter: colours('#7f4728', '#c0824e', '#e6c99f', '#f9efde'),
    saturn: colours('#a67c40', '#d3af6b', '#ecd6a3', '#fbf1d5'),
    uranus: colours('#7accd6', '#a2e3e8', '#cdf5f4'),
    neptune: colours('#10236f', '#2149bd', '#4a7fea', '#a6c9ff'),
    pluto: colours('#4e3123', '#98704f', '#cfb391', '#f4e6d2'),
    moon: colours('#4c4d54', '#85878f', '#bcbdc3', '#ececef'),
};
const redSpot = colour('#b43e22');
const deepSpot = colour('#0b1850');
const heart = colour('#f8ecda');

/** Grey rock with pits in it. */
const rock = (x: number, y: number, z: number) => clamp((clouds(x * 3.2, y * 3.2, z * 3.2) - 0.3) * 1.5 + (cloud(x * 9, y * 9, z * 9) - 0.5) * 0.42);
/** Belts of cloud around a gas planet. */
const belts = (x: number, y: number, z: number, count: number, unrest: number) =>
    0.5 + 0.4 * Math.sin(y * count + clouds(x * 2, y * 5, z * 2) * unrest) + (clouds(x * 3, y * 14, z * 3) - 0.5) * 0.5;

/** The sun, then the planets from the inside out, in the order of the skill fields. */
export const bodies: Body[] = [
    { name: 'Sun', size: 5, tint: '#ffd24a', tilt: 0.1, paint: (out, x, y, z) => shade(out, scales.sun, (clouds(x * 5, y * 5, z * 5) - 0.22) * 1.8) },
    { name: 'Mercury', size: 0.85, tint: '#b8aea3', tilt: 0.02, paint: (out, x, y, z) => shade(out, scales.mercury, rock(x, y, z)) },
    {
        name: 'Venus', size: 1, tint: '#f0c985', tilt: 0.06,
        paint: (out, x, y, z) => {
            const bend = clouds(x * 1.4, y * 1.6 + 4, z * 1.4) * 2.2;
            shade(out, scales.venus, (clouds(x * 1.3 + bend, y * 4.2 + bend, z * 1.3) - 0.26) * 1.9);
        },
    },
    {
        name: 'Earth', size: 1.05, tint: '#4f9be8', tilt: 0.41,
        paint: (out, x, y, z) => {
            const height = clouds(x * 1.9 + 7, y * 1.9, z * 1.9);
            if (height > 0.515) shade(out, scales.land, (height - 0.515) * 4.6 + Math.abs(y) * 0.12);
            else shade(out, scales.sea, 1 - (0.515 - height) * 5);
            cover(out, WHITE, poles(y, 0.84));
            cover(out, WHITE, clamp((clouds(x * 2.6 + 21, y * 5.2, z * 2.6) - 0.53) * 6) * 0.88);
        },
    },
    {
        name: 'Mars', size: 0.9, tint: '#e2713e', tilt: 0.44,
        paint: (out, x, y, z) => {
            shade(out, scales.mars, (clouds(x * 2.1 + 3, y * 2.6, z * 2.1) - 0.24) * 1.85);
            cover(out, WHITE, poles(y, 0.9) * 0.92);
        },
    },
    {
        name: 'Jupiter', size: 1.6, tint: '#e3b488', tilt: 0.06,
        paint: (out, x, y, z, turn) => {
            shade(out, scales.jupiter, belts(x, y, z, 15, 3.2));
            cover(out, redSpot, spot(turn, y, 2.4, 0.36, 0.36, 0.17) * 0.9);
        },
    },
    {
        name: 'Saturn', size: 1.3, tint: '#ead09a', tilt: 0.42, rings: { at: [1.34, 1.43, 1.52, 1.61, 1.7, 1.88, 1.97, 2.06], width: 0.085 },
        paint: (out, x, y, z) => shade(out, scales.saturn, 0.55 + (belts(x, y, z, 17, 1.1) - 0.5) * 0.62),
    },
    {
        name: 'Uranus', size: 1.15, tint: '#a6e6ea', tilt: 1.32, rings: { at: [1.56, 1.72], width: 0.022 },
        paint: (out, x, y, z) => shade(out, scales.uranus, 0.5 + y * 0.3 + (clouds(x, y * 6, z) - 0.5) * 0.35),
    },
    {
        name: 'Neptune', size: 1.12, tint: '#5584f2', tilt: 0.49,
        paint: (out, x, y, z, turn) => {
            shade(out, scales.neptune, 0.42 + (belts(x, y, z, 7, 2.4) - 0.5) * 0.5);
            cover(out, deepSpot, spot(turn, y, 2.6, 0.3, 0.34, 0.16) * 0.7);
            cover(out, WHITE, clamp((clouds(x * 2 + 9, y * 12, z * 2) - 0.64) * 7) * 0.75);
        },
    },
    {
        name: 'Pluto', size: 0.8, tint: '#d6ba97', tilt: 0.3,
        paint: (out, x, y, z, turn) => {
            shade(out, scales.pluto, rock(x * 0.8, y * 0.8, z * 0.8));
            // The pale plain that looks like a heart
            cover(out, heart, Math.max(spot(turn, y, 2.15, 0.02, 0.4, 0.36), spot(turn, y, 2.72, -0.04, 0.4, 0.34), spot(turn, y, 2.44, 0.28, 0.3, 0.36)) * 0.9);
        },
    },
];
/** What the skills look like, around any of them. */
export const MOON = bodies.push({ name: 'Moon', size: 0, tint: '#c8c9d0', tilt: 0.2, paint: (out, x, y, z) => shade(out, scales.moon, rock(x, y, z)) }) - 1;

const rgb = (hue: number, saturation: number, light: number) => {
    const spread = saturation * Math.min(light, 1 - light);
    return [0, 8, 4].map((offset) => {
        const at = (offset + (((hue % 360) + 360) % 360) / 30) % 12;
        return 255 * (light - spread * Math.max(-1, Math.min(at - 3, 9 - at, 1)));
    });
};
const css = (hue: number, saturation: number, light: number, alpha = 1) =>
    `rgb(${rgb(hue, saturation, light).map(Math.round).join(' ')} / ${alpha})`;

function hueOf([r, g, b]: number[]) {
    const high = Math.max(r, g, b);
    const range = high - Math.min(r, g, b) || 1;
    if (high === r) return 60 * ((g - b) / range);
    return high === g ? 60 * ((b - r) / range + 2) : 60 * ((r - g) / range + 4);
}

function sheet(width: number, height = width): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return [canvas, canvas.getContext('2d')!];
}

/** A small cube of random values that repeats, for the noise below. */
const CUBE = 32;
const cube = Float32Array.from({ length: CUBE ** 3 }, (_, i) => noise(i * 0.7));

/** Smooth noise in 3D. Sampled on a sphere, it leaves no seam. Written out in full because it runs millions of times. */
function cloud(x: number, y: number, z: number) {
    const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    const u = ease(x - i);
    const v = ease(y - j);
    const w = ease(z - k);
    const last = CUBE - 1;
    const x0 = i & last;
    const x1 = (i + 1) & last;
    const y0 = (j & last) * CUBE;
    const y1 = ((j + 1) & last) * CUBE;
    const z0 = (k & last) * CUBE * CUBE;
    const z1 = ((k + 1) & last) * CUBE * CUBE;
    const front = mix(mix(cube[x0 + y0 + z0], cube[x1 + y0 + z0], u), mix(cube[x0 + y1 + z0], cube[x1 + y1 + z0], u), v);
    const behind = mix(mix(cube[x0 + y0 + z1], cube[x1 + y0 + z1], u), mix(cube[x0 + y1 + z1], cube[x1 + y1 + z1], u), v);
    return mix(front, behind, w);
}

const clouds = (x: number, y: number, z: number) =>
    cloud(x, y, z) * 0.52 + cloud(x * 2.1, y * 2.1, z * 2.1) * 0.27 + cloud(x * 4.3, y * 4.3, z * 4.3) * 0.14 + cloud(x * 8.7, y * 8.7, z * 8.7) * 0.07;

/** Paints one surface, and pauses after every row so the work can be spread over many frames. */
function* paintTexture({ paint }: Body, seed: number): Generator<void, HTMLCanvasElement> {
    const { width, height } = TEXTURE;
    const [canvas, context] = sheet(width + SEAM, height);
    const image = context.createImageData(width, height);
    const out: Colour = [0, 0, 0];
    for (let row = 0; row < height; row++) {
        const y = (row / height) * 2 - 1;
        const around = Math.sqrt(1 - y * y);
        for (let column = 0; column < width; column++) {
            const turn = (column / width) * TAU;
            paint(out, Math.cos(turn) * around + seed * 9, y, Math.sin(turn) * around, turn);
            const at = (row * width + column) * 4;
            for (let c = 0; c < 3; c++) image.data[at + c] = out[c];
            image.data[at + 3] = 255;
        }
        yield;
    }
    context.putImageData(image, 0, 0);
    context.putImageData(image, width, 0);
    return canvas;
}

/** The surfaces are the same in every theme, so they are painted once and kept. */
const textures: HTMLCanvasElement[] = [];
let work: ReturnType<typeof paintTexture> | null = null;

/** A soft round light. */
function paintGlow(stops: [number, string][]) {
    const [canvas, context] = sheet(256);
    const glow = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([at, colour]) => glow.addColorStop(at, colour));
    context.fillStyle = glow;
    context.fillRect(0, 0, 256, 256);
    return canvas;
}

/** Thin light at the edge of a globe, on the side that faces the sun (to the right here). */
function paintRim() {
    const canvas = paintGlow([[0, 'transparent'], [0.74, 'transparent'], [0.93, sheer('#ffd9a0', 0.32)], [1, sheer('#fff3dc', 0.9)]]);
    const context = canvas.getContext('2d')!;
    const side = context.createLinearGradient(70, 0, 230, 0);
    side.addColorStop(0, 'transparent');
    side.addColorStop(1, '#000');
    context.globalCompositeOperation = 'destination-in';
    context.fillStyle = side;
    context.fillRect(0, 0, 256, 256);
    return canvas;
}

/** Night on the side away from the sun. */
function paintNight() {
    const [canvas, context] = sheet(256);
    const night = context.createRadialGradient(196, 128, 20, 176, 128, 176);
    night.addColorStop(0, 'rgb(2 4 12 / 0)');
    night.addColorStop(0.45, 'rgb(2 4 12 / 0.16)');
    night.addColorStop(0.8, 'rgb(2 4 12 / 0.82)');
    night.addColorStop(1, 'rgb(2 4 12 / 0.95)');
    context.fillStyle = night;
    context.fillRect(0, 0, 256, 256);
    return canvas;
}

/** The sun's rays. Two copies turning against each other make it shimmer. */
function paintRays() {
    const [canvas, context] = sheet(512);
    context.translate(256, 256);
    for (let i = 0; i < 110; i++) {
        const reach = 90 + 166 * noise(i + 11) ** 2;
        const ray = context.createLinearGradient(0, 0, reach, 0);
        ray.addColorStop(0.2, sheer('#ffb92e', 0.17));
        ray.addColorStop(1, 'transparent');
        context.fillStyle = ray;
        context.save();
        context.rotate(noise(i) * TAU);
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(reach, -3 - 7 * noise(i + 70));
        context.lineTo(reach, 3 + 7 * noise(i + 90));
        context.fill();
        context.restore();
    }
    return canvas;
}

/** A spiral galaxy seen from above: its glowing gas, or its stars. Up close only the gas is shown. */
function paintGalaxy(part: 'gas' | 'stars', base: number, ramp: string[]) {
    const size = 1200;
    const [canvas, context] = sheet(size);
    context.translate(size / 2, size / 2);
    context.globalCompositeOperation = 'lighter';
    const onArm = (seed: number, spread: number) => {
        const out = noise(seed) ** 0.72;
        const arm = Math.floor(noise(seed + 0.31) * 4);
        const strength = arm < 2 ? 1 : 0.55;
        const scatter = (noise(seed + 0.57) + noise(seed + 0.73) + noise(seed + 0.91) - 1.5) * spread * (0.35 + out);
        const turn = (arm * TAU) / 4 + Math.log(0.09 + out) * 2.7 + scatter;
        return { x: Math.cos(turn) * out * 560, y: Math.sin(turn) * out * 560, out, strength };
    };
    for (let i = 0; part === 'gas' && i < 300; i++) {
        const { x, y, out, strength } = onArm(i + 5000, 0.42);
        const radius = 34 + 74 * noise(i + 800);
        const tone = base + (noise(i + 300) < 0.22 ? 90 : (out - 0.4) * 50);
        const gas = context.createRadialGradient(x, y, 0, x, y, radius);
        gas.addColorStop(0, css(tone, 0.85, 0.55, 0.17 * strength * (1.2 - out)));
        gas.addColorStop(1, 'transparent');
        context.fillStyle = gas;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; part === 'stars' && i < 9000; i++) {
        const { x, y, out, strength } = onArm(i + 0.13, 0.95);
        const bright = noise(i + 0.77);
        context.globalAlpha = (0.22 + 0.75 * bright ** 4) * strength * (1.1 - out * 0.8);
        context.fillStyle = bright > 0.82 ? '#fff' : ramp[Math.floor(noise(i + 0.41) * ramp.length)];
        const dot = 0.9 + 1.5 * bright ** 9;
        context.fillRect(x, y, dot, dot);
    }
    if (part === 'stars') return canvas;
    const core = context.createRadialGradient(0, 0, 0, 0, 0, 230);
    core.addColorStop(0, css(base, 1, 0.92, 0.75));
    core.addColorStop(0.18, css(base, 0.95, 0.72, 0.34));
    core.addColorStop(1, 'transparent');
    context.fillStyle = core;
    context.fillRect(-230, -230, 460, 460);
    // Shrinking it twice smooths out the fine pattern that browsers add to gradients.
    return [600, 300].reduce((larger, width) => {
        const [smaller, brush] = sheet(width);
        brush.drawImage(larger, 0, 0, width, width);
        return smaller;
    }, canvas);
}

export type Art = ReturnType<typeof makeArt>;

export function makeArt(stops: number[][]) {
    const base = hueOf(stops[1]);
    const ramp = gradientRamp(stops, 12);
    return {
        ramp,
        /** Flat colour of a body: for its glow, its ring and its smallest size. */
        tints: bodies.map(({ tint }) => tint),
        sky: [css(base + 14, 0.5, 0.09), css(base + 8, 0.55, 0.045), css(base, 0.5, 0.022)],
        gas: paintGalaxy('gas', base, ramp),
        stars: paintGalaxy('stars', base, ramp),
        night: paintNight(),
        rays: paintRays(),
        rim: paintRim(),
        corona: paintGlow([[0, sheer('#fff1b0', 0.72)], [0.2, sheer('#ffc531', 0.5)], [0.45, sheer('#ff8a14', 0.17)], [1, 'transparent']]),
        flare: paintGlow([[0, '#fff'], [0.18, sheer('#ffe08a', 0.85)], [0.5, sheer('#ffa726', 0.2)], [1, 'transparent']]),
        spark: paintGlow([[0, '#fff'], [0.18, css(base, 1, 0.84, 0.85)], [0.5, css(base, 1, 0.6, 0.2)], [1, 'transparent']]),
        halos: bodies.map(({ tint }) => paintGlow([[0, sheer(tint, 0.5)], [0.62, sheer(tint, 0.36)], [1, 'transparent']])),
        textures,
        /** Works on the missing surfaces for a few milliseconds, so that no frame has to wait for them. */
        paintMore: (budget: number) => {
            const stop = performance.now() + budget;
            while (textures.length < bodies.length && performance.now() < stop) {
                work ??= paintTexture(bodies[textures.length], textures.length);
                const step = work.next();
                if (!step.done) continue;
                textures.push(step.value);
                work = null;
            }
        },
    };
}

/** A turning globe: thin upright slices of its surface, narrower towards the edges. */
export function drawGlobe(context: CanvasRenderingContext2D, texture: HTMLCanvasElement, radius: number, turn: number) {
    const slices = Math.ceil(clamp(radius, 12, 72));
    const { width, height } = TEXTURE;
    const start = (((turn / TAU) % 1) + 1) % 1;
    for (let i = 0; i < slices; i++) {
        const left = -1 + (2 * i) / slices;
        const from = Math.asin(left) / TAU;
        const to = Math.asin(Math.min(1, left + 2 / slices)) / TAU;
        const source = (((start + from) % 1) + 1) % 1;
        context.drawImage(texture, source * width, 0, (to - from) * width, height, left * radius, -radius, (2 * radius) / slices + 0.7, radius * 2);
    }
}
