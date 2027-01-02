import type { Interest } from '../../data/portfolio';
import { DOTS, fill, type Place, type Shape } from '../dots/shape';
import { TAU } from '../galaxy/art';

const ball = (roll: () => number, radius: number): Place => {
    const up = roll() * 2 - 1;
    const turn = roll() * TAU;
    const wide = Math.sqrt(1 - up * up) * radius;
    return [Math.cos(turn) * wide, up * radius, Math.sin(turn) * wide];
};

/** The sign for a wireless signal, struck out. */
const noSignal = fill(11, (part, roll) => {
    const depth = (roll() - 0.5) * 0.16;
    if (part < 0.3) {
        const along = roll() * 2 - 1;
        const across = (roll() - 0.5) * 0.075;
        return [along * 0.82 + across, along * 0.82 - across, depth];
    }
    for (;;) {
        const pick = roll();
        const radius = pick < 0.07 ? Math.sqrt(roll()) * 0.12 : (pick < 0.27 ? 0.46 : pick < 0.57 ? 0.86 : 1.26) + (roll() - 0.5) * 0.13;
        const angle = pick < 0.07 ? roll() * TAU : -TAU / 4 + (roll() - 0.5) * (TAU / 4.1);
        const [x, y] = [Math.cos(angle) * radius, Math.sin(angle) * radius + 0.62];
        // Room around the stroke, so that it stays clear
        if (Math.abs(x - y) > 0.17) return [x, y, depth];
    }
});

const cube = fill(23, (part, roll) => {
    const half = 0.66;
    const side = () => (roll() < 0.5 ? -half : half);
    const free = () => (roll() * 2 - 1) * half;
    const place: Place = part < 0.62 ? [free(), side(), side()] : [free(), free(), side()];
    const first = Math.floor(roll() * 3);
    return [place[first], place[(first + 1) % 3], place[(first + 2) % 3]];
});

/** A chip with a spark in the middle. */
const chip = fill(37, (part, roll) => {
    const depth = (roll() - 0.5) * 0.14;
    const half = 0.62;
    const sign = roll() < 0.5 ? -1 : 1;
    const flip = roll() < 0.5;
    const turned = (x: number, y: number): Place => (flip ? [x, y, depth] : [y, x, depth]);
    if (part < 0.28) return turned((roll() * 2 - 1) * half, sign * (half - roll() * 0.05));
    if (part < 0.56) return turned((Math.floor(roll() * 5) - 2) * 0.24 + (roll() - 0.5) * 0.05, sign * (half + 0.07 + roll() * 0.24));
    if (part < 0.84) {
        for (;;) {
            const [x, y] = [(roll() * 2 - 1) * 0.42, (roll() * 2 - 1) * 0.42];
            if (Math.sqrt(Math.abs(x)) + Math.sqrt(Math.abs(y)) < Math.sqrt(0.42)) return [x, y, depth];
        }
    }
    return turned((roll() * 2 - 1) * 0.5, sign * 0.5 + (roll() - 0.5) * 0.02);
});

const COLUMNS = 60;
const sea = fill(41, (part) => {
    const i = Math.round(part * DOTS);
    return [((i % COLUMNS) / (COLUMNS - 1) - 0.5) * 2.3, 0, (Math.floor(i / COLUMNS) / (DOTS / COLUMNS - 1) - 0.5) * 1.9];
});

/** One in the middle that talks to six around it. */
const helpers: Place[] = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * TAU) * 0.95, (i % 2 ? -1 : 1) * 0.42, Math.sin((i / 6) * TAU) * 0.95]);
const network = fill(59, (part, roll) => {
    if (part < 0.28) return ball(roll, 0.3);
    const [x, y, z] = helpers[Math.floor(roll() * helpers.length)];
    if (part < 0.8) {
        const dot = ball(roll, 0.155);
        return [x + dot[0], y + dot[1], z + dot[2]];
    }
    const along = 0.34 + roll() * 0.48;
    return [x * along, y * along, z * along];
});

export const shapes: Record<Interest['id'], Shape> = {
    offline: { name: 'offline', places: noSignal, spins: false, pitch: 0.08 },
    spatial: { name: 'spatial', places: cube, spins: true, pitch: 0.5 },
    ai: { name: 'ai', places: chip, spins: false, pitch: 0.3 },
    sensors: { name: 'sensors', places: sea, spins: false, pitch: 0.62, waves: true },
    agents: { name: 'agents', places: network, spins: true, pitch: 0.34 },
};
