import type { FestivalId } from '../../config/festivals';
import { TAU, clamp, mix } from '../galaxy/art';

export interface Sky {
    width: number;
    height: number;
    /** The page is white, so light has to be drawn as colour. */
    light: boolean;
    /** Pixels scrolled since the last frame, and from the top. */
    scrolled: number;
    top: number;
}

export interface Scene {
    draw: (context: CanvasRenderingContext2D, seconds: number, clock: number) => void;
    /** Someone clicked the page here. */
    poke: (x: number, y: number) => void;
}

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
/** Somewhere in the side margins, clear of the text. */
const margin = (width: number) => (Math.random() < 0.5 ? between(0.01, 0.11) : between(0.89, 0.99)) * width;
/** Things hung under the menu bar fade as the page scrolls away from them. */
const hanging = (sky: Sky) => clamp(1 - sky.top / 420);
const MENU = 68;

interface Spark {
    x: number;
    y: number;
    dx: number;
    dy: number;
    age: number;
    life: number;
    size: number;
    colour: string;
}

/** Rockets and sparks, shared by the festivals that have fireworks. */
function makeFireworks(sky: Sky) {
    const sparks: Spark[] = [];
    const rockets: { x: number; y: number; end: number; speed: number; colours: string[] }[] = [];

    const burst = (x: number, y: number, colours: string[], count = 70, power = 240) => {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * TAU + between(-0.05, 0.05);
            const speed = power * (i % 3 ? between(0.85, 1) : between(0.25, 0.7));
            sparks.push({ x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, age: 0, life: between(0.9, 1.7), size: between(1.1, 2.3), colour: pick(colours) });
        }
    };
    return {
        burst,
        launch: (colours: string[]) => {
            rockets.push({ x: margin(sky.width) + between(-30, 30), y: sky.height, end: between(0.16, 0.5) * sky.height, speed: between(420, 560), colours });
        },
        draw: (context: CanvasRenderingContext2D, seconds: number) => {
            context.globalCompositeOperation = sky.light ? 'source-over' : 'lighter';
            context.lineCap = 'round';
            for (let i = rockets.length - 1; i >= 0; i--) {
                const rocket = rockets[i];
                rocket.y -= rocket.speed * seconds;
                context.globalAlpha = 0.8;
                context.strokeStyle = rocket.colours[0];
                context.lineWidth = 2;
                context.beginPath();
                context.moveTo(rocket.x, rocket.y);
                context.lineTo(rocket.x, rocket.y + 26);
                context.stroke();
                if (rocket.y > rocket.end) continue;
                burst(rocket.x, rocket.y, rocket.colours);
                rockets.splice(i, 1);
            }
            for (let i = sparks.length - 1; i >= 0; i--) {
                const spark = sparks[i];
                spark.age += seconds;
                if (spark.age > spark.life) {
                    sparks.splice(i, 1);
                    continue;
                }
                const drag = Math.exp(-1.9 * seconds);
                spark.dx *= drag;
                spark.dy = spark.dy * drag + 70 * seconds;
                spark.x += spark.dx * seconds;
                spark.y += spark.dy * seconds;
                context.globalAlpha = (1 - spark.age / spark.life) ** 1.3;
                context.strokeStyle = spark.colour;
                context.lineWidth = spark.size;
                context.beginPath();
                context.moveTo(spark.x, spark.y);
                context.lineTo(spark.x - spark.dx * 0.045, spark.y - spark.dy * 0.045);
                context.stroke();
            }
            context.globalCompositeOperation = 'source-over';
        },
    };
}

/** Runs something again and again, a random time apart. */
function every(low: number, high: number, run: () => void) {
    let wait = between(0.3, low);
    return (seconds: number) => {
        wait -= seconds;
        if (wait > 0) return;
        wait = between(low, high);
        run();
    };
}

/** Small lamps on wires that sag under the menu bar. */
function drawLights(context: CanvasRenderingContext2D, sky: Sky, clock: number, colours: string[]) {
    const shown = hanging(sky);
    if (!shown) return;
    const spans = Math.max(2, Math.round(sky.width / 300));
    const wide = sky.width / spans;
    for (let s = 0; s < spans; s++) {
        const sag = (at: number) => MENU + 34 * 4 * at * (1 - at) + 2 * Math.sin(clock * 0.9 + s + at * 3);
        context.globalAlpha = shown * 0.35;
        context.strokeStyle = colours[0];
        context.lineWidth = 1;
        context.beginPath();
        for (let i = 0; i <= 20; i++) context.lineTo((s + i / 20) * wide, sag(i / 20));
        context.stroke();
        for (let i = 1; i < 10; i++) {
            const [x, y, colour] = [(s + i / 10) * wide, sag(i / 10) + 6, colours[(i + s) % colours.length]];
            const glow = 0.55 + 0.45 * Math.sin(clock * 2.1 + i * 1.9 + s * 2.3);
            context.fillStyle = colour;
            context.globalAlpha = shown * glow * 0.2;
            context.beginPath();
            context.arc(x, y, 10, 0, TAU);
            context.fill();
            context.globalAlpha = shown * (0.45 + glow * 0.55);
            context.beginPath();
            context.ellipse(x, y, 2.6, 3.8, 0, 0, TAU);
            context.fill();
        }
    }
}

/** A toran: strings of marigolds and mango leaves over the doorway. */
function drawToran(context: CanvasRenderingContext2D, sky: Sky, clock: number) {
    const shown = hanging(sky);
    if (!shown) return;
    const gap = 58;
    const count = Math.ceil(sky.width / gap) + 1;
    context.globalAlpha = shown;
    for (let i = 0; i < count; i++) {
        const lean = 0.09 * Math.sin(clock * 1.1 + i * 0.5) + clamp(sky.scrolled * 0.004, -0.2, 0.2);
        const flowers = i % 2 ? 3 : 5;
        context.save();
        context.translate(i * gap + (sky.width - (count - 1) * gap) / 2, MENU);
        context.rotate(lean);
        for (let f = 0; f < flowers; f++) {
            const y = 5 + f * 9;
            context.fillStyle = (f + i) % 2 ? '#f59e0b' : '#ea580c';
            context.beginPath();
            for (let p = 0; p < 7; p++) {
                context.moveTo(0, y);
                context.arc(Math.cos((p / 7) * TAU) * 2.7, y + Math.sin((p / 7) * TAU) * 2.7, 2.5, 0, TAU);
            }
            context.fill();
            context.fillStyle = '#fcd34d';
            context.beginPath();
            context.arc(0, y, 1.6, 0, TAU);
            context.fill();
        }
        context.fillStyle = '#3f9142';
        context.beginPath();
        const end = 3 + flowers * 9;
        context.moveTo(0, end);
        context.quadraticCurveTo(6, end + 9, 0, end + 19);
        context.quadraticCurveTo(-6, end + 9, 0, end);
        context.fill();
        context.restore();
    }
}

function snow(sky: Sky): Scene {
    const flakes = Array.from({ length: clamp(sky.width / 15, 34, 96) | 0 }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height, near: Math.random() ** 1.6, phase: between(0, TAU), push: 0 }));
    return {
        poke: (x, y) => {
            for (let i = 0; i < 14; i++) flakes.push({ x, y, near: between(0.3, 0.9), phase: between(0, TAU), push: between(-160, 160) });
            if (flakes.length > 170) flakes.splice(0, flakes.length - 170);
        },
        draw: (context, seconds, clock) => {
            context.strokeStyle = context.fillStyle = sky.light ? '#6f9fd0' : '#eaf4ff';
            context.lineCap = 'round';
            for (const flake of flakes) {
                const { near, phase } = flake;
                flake.y += (24 + near * 62) * seconds - sky.scrolled * near * 0.35;
                flake.push *= Math.exp(-1.6 * seconds);
                flake.x += (Math.sin(clock * 0.7 + phase) * 16 * (0.4 + near) + flake.push) * seconds;
                if (flake.y > sky.height + 12) flake.y = -12;
                if (flake.y < -12) flake.y = sky.height + 12;
                if (flake.x < -12) flake.x = sky.width + 12;
                if (flake.x > sky.width + 12) flake.x = -12;
                context.globalAlpha = 0.22 + near * 0.5;
                if (near < 0.55) {
                    context.beginPath();
                    context.arc(flake.x, flake.y, 0.8 + near * 2.4, 0, TAU);
                    context.fill();
                    continue;
                }
                const size = 3 + near * 5;
                context.lineWidth = 1.1;
                context.beginPath();
                for (let arm = 0; arm < 6; arm++) {
                    const angle = (arm / 6) * TAU + clock * 0.25 + phase;
                    const at = (reach: number, turn: number) => [flake.x + Math.cos(angle + turn) * size * reach, flake.y + Math.sin(angle + turn) * size * reach] as const;
                    context.moveTo(flake.x, flake.y);
                    context.lineTo(...at(1, 0));
                    context.moveTo(...at(0.9, 0.36));
                    context.lineTo(...at(0.55, 0));
                    context.lineTo(...at(0.9, -0.36));
                }
                context.stroke();
            }
        },
    };
}

const PARTY = ['#ffd166', '#ef476f', '#4cc9f0', '#b388ff', '#80ed99'];

function newYear(sky: Sky): Scene {
    const fireworks = makeFireworks(sky);
    const launch = every(1.5, 3.2, () => fireworks.launch([pick(PARTY), '#ffe9b0']));
    return {
        poke: (x, y) => fireworks.burst(x, y, [pick(PARTY), pick(PARTY), '#ffe9b0'], 54, 200),
        draw: (context, seconds, clock) => {
            drawLights(context, sky, clock, PARTY);
            launch(seconds);
            fireworks.draw(context, seconds);
        },
    };
}

function kites(sky: Sky): Scene {
    const paper = [['#ef476f', '#ffd166'], ['#118ab2', '#f8f9fa'], ['#06d6a0', '#ef476f'], ['#ff7b00', '#7b2cbf'], ['#ffd166', '#118ab2'], ['#e63946', '#f1faee']];
    const make = (x: number, y: number, size: number, leaving = false) => ({ x, y, size, phase: between(0, TAU), colours: pick(paper), leaving, age: 0 });
    const places = sky.width < 768 ? [[0.1, 0.2], [0.92, 0.32], [0.88, 0.7]] : [[0.035, 0.24], [0.055, 0.62], [0.95, 0.2], [0.965, 0.55], [0.55, 0.14]];
    const flying = places.map(([x, y], i) => ({ ...make(x * sky.width, y * sky.height, between(19, 30)), colours: paper[i] }));
    return {
        poke: (x, y) => flying.push(make(x, y, between(20, 28), true)),
        draw: (context, seconds, clock) => {
            for (let i = flying.length - 1; i >= 0; i--) {
                const kite = flying[i];
                const { size, phase, colours } = kite;
                kite.age += seconds;
                if (kite.leaving) kite.y -= (110 + kite.age * 90) * seconds;
                if (kite.y < -80) {
                    flying.splice(i, 1);
                    continue;
                }
                const gust = Math.sin(clock * 0.8 + phase) + 0.5 * Math.sin(clock * 1.9 + phase * 2);
                const x = kite.x + gust * 16;
                const y = kite.y + Math.sin(clock * 1.2 + phase) * 11 - clamp(sky.scrolled * 0.6, -30, 30);
                const lean = gust * 0.24 + 0.12;
                context.globalAlpha = 0.28;
                context.strokeStyle = sky.light ? '#475569' : '#ffffff';
                context.lineWidth = 0.8;
                context.beginPath();
                context.moveTo(x, y);
                context.quadraticCurveTo(x - gust * 24, mix(y, sky.height, 0.6), mix(x, sky.width / 2, 0.12), sky.height + 20);
                context.stroke();

                context.save();
                context.translate(x, y);
                context.rotate(lean);
                context.globalAlpha = Math.min(1, 0.92 * (kite.leaving ? kite.age * 5 : 1));
                // Left and right halves in two colours, as sold in every lane in January
                [-1, 1].forEach((side, half) => {
                    context.fillStyle = colours[half];
                    context.beginPath();
                    context.moveTo(0, -size);
                    context.lineTo(side * size * 0.86, -size * 0.08);
                    context.lineTo(0, size);
                    context.fill();
                });
                context.strokeStyle = 'rgb(20 20 30 / 0.45)';
                context.lineWidth = 1;
                context.beginPath();
                context.moveTo(0, -size);
                context.lineTo(0, size);
                context.moveTo(-size * 0.86, -size * 0.08);
                context.quadraticCurveTo(0, -size * 0.75, size * 0.86, -size * 0.08);
                context.stroke();
                context.fillStyle = colours[0];
                context.beginPath();
                context.moveTo(0, size * 0.86);
                context.lineTo(size * 0.26, size * 1.34);
                context.lineTo(-size * 0.26, size * 1.34);
                context.fill();
                context.restore();
            }
        },
    };
}

function holi(sky: Sky): Scene {
    const powder = ['#ff2e88', '#ffb400', '#12c971', '#3d8bff', '#a13dff', '#ff5a1f'];
    const clouds: { x: number; y: number; dx: number; dy: number; size: number; age: number; life: number; colour: string; dust: boolean }[] = [];
    const throwPowder = (x: number, y: number, power: number) => {
        const pair = [pick(powder), pick(powder)];
        for (let i = 0; i < 12; i++) {
            const angle = between(0, TAU);
            clouds.push({ x, y, dx: Math.cos(angle) * between(20, 120) * power, dy: Math.sin(angle) * between(20, 100) * power, size: between(26, 62) * power, age: 0, life: between(2.2, 3.8), colour: pair[i % 2], dust: false });
        }
        for (let i = 0; i < 34; i++) {
            const angle = between(0, TAU);
            const speed = between(40, 330) * power;
            clouds.push({ x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, size: between(0.8, 2.4), age: 0, life: between(1.2, 2.8), colour: pair[i % 2], dust: true });
        }
        if (clouds.length > 420) clouds.splice(0, clouds.length - 420);
    };
    const go = every(0.8, 1.7, () => throwPowder(margin(sky.width), between(0.15, 0.9) * sky.height, 1));
    return {
        poke: (x, y) => throwPowder(x, y, 0.9),
        draw: (context, seconds) => {
            go(seconds);
            for (let i = clouds.length - 1; i >= 0; i--) {
                const cloud = clouds[i];
                cloud.age += seconds;
                if (cloud.age > cloud.life) {
                    clouds.splice(i, 1);
                    continue;
                }
                const drag = Math.exp(-2.4 * seconds);
                cloud.dx *= drag;
                cloud.dy = cloud.dy * drag + (cloud.dust ? 46 : 8) * seconds;
                cloud.x += cloud.dx * seconds;
                cloud.y += cloud.dy * seconds;
                const left = 1 - cloud.age / cloud.life;
                context.fillStyle = cloud.colour;
                if (cloud.dust) {
                    context.globalAlpha = left * 0.85;
                    context.fillRect(cloud.x, cloud.y, cloud.size, cloud.size);
                    continue;
                }
                const size = cloud.size * (1 + (1 - left) * 0.7);
                const soft = context.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, size);
                soft.addColorStop(0, cloud.colour);
                soft.addColorStop(1, `${cloud.colour}00`);
                context.globalAlpha = left * 0.3;
                context.fillStyle = soft;
                context.fillRect(cloud.x - size, cloud.y - size, size * 2, size * 2);
            }
        },
    };
}

function navratri(sky: Sky): Scene {
    const colours = ['#f59e0b', '#ea580c', '#fbbf24', '#e11d48'];
    const petal = (x: number, y: number, dx = 0, dy = 0) => ({ x, y, dx, dy, size: between(3.5, 6.5), phase: between(0, TAU), colour: pick(colours) });
    const petals = Array.from({ length: sky.width < 768 ? 14 : 30 }, () => petal(Math.random() * sky.width, Math.random() * sky.height));
    // Dancers going round in a garba circle, seen as lamps, in both bottom corners
    const circle = (context: CanvasRenderingContext2D, x: number, clock: number, way: number) => {
        [[150, 16], [106, 11], [62, 7]].forEach(([reach, dancers], ring) => {
            context.globalAlpha = 0.3;
            context.strokeStyle = colours[ring];
            context.lineWidth = 1;
            context.beginPath();
            context.arc(x, sky.height, reach, 0, TAU);
            context.stroke();
            for (let i = 0; i < dancers; i++) {
                const angle = (i / dancers) * TAU + clock * 0.32 * way * (ring % 2 ? -1 : 1);
                const step = 1 + 0.07 * Math.sin(clock * 5.8 + i * Math.PI);
                context.fillStyle = colours[(i + ring) % colours.length];
                context.globalAlpha = 0.85;
                context.beginPath();
                context.arc(x + Math.cos(angle) * reach * step, sky.height + Math.sin(angle) * reach * step, 3.4, 0, TAU);
                context.fill();
            }
        });
    };
    return {
        poke: (x, y) => {
            for (let i = 0; i < 16; i++) petals.push(petal(x, y, between(-190, 190), between(-230, 60)));
            if (petals.length > 110) petals.splice(0, petals.length - 110);
        },
        draw: (context, seconds, clock) => {
            drawToran(context, sky, clock);
            if (sky.width >= 1024) {
                circle(context, 0, clock, 1);
                circle(context, sky.width, clock, -1);
            }
            for (const p of petals) {
                const drag = Math.exp(-1.8 * seconds);
                p.dx *= drag;
                p.dy *= drag;
                p.x += (p.dx + Math.sin(clock + p.phase) * 22) * seconds;
                p.y += (p.dy + 30 + p.size * 4) * seconds - sky.scrolled * 0.12;
                if (p.y > sky.height + 10) Object.assign(p, { y: -10, x: Math.random() * sky.width });
                context.globalAlpha = 0.7;
                context.fillStyle = p.colour;
                context.beginPath();
                context.ellipse(p.x, p.y, p.size, p.size * (0.25 + 0.5 * Math.abs(Math.sin(clock * 1.4 + p.phase))), clock * 0.8 + p.phase, 0, TAU);
                context.fill();
            }
        },
    };
}

function diwali(sky: Sky): Scene {
    const gold = ['#ffd27a', '#ffb347', '#fff1c4'];
    const fireworks = makeFireworks(sky);
    const launch = every(2.6, 5, () => fireworks.launch([...gold, pick(PARTY)]));
    const lanterns = Array.from({ length: sky.width < 768 ? 4 : 9 }, () => ({ x: margin(sky.width), y: Math.random() * sky.height, near: between(0.4, 1), phase: between(0, TAU) }));
    return {
        poke: (x, y) => fireworks.burst(x, y, gold, 46, 170),
        draw: (context, seconds, clock) => {
            drawLights(context, sky, clock, ['#ffd27a', '#ff9f45', '#fff1c4', '#ff6b3d']);
            for (const lantern of lanterns) {
                lantern.y -= (12 + lantern.near * 16) * seconds + sky.scrolled * lantern.near * 0.15;
                if (lantern.y < -50) Object.assign(lantern, { y: sky.height + 50, x: margin(sky.width) });
                if (lantern.y > sky.height + 60) lantern.y = -40;
                const size = 9 + lantern.near * 11;
                const x = lantern.x + Math.sin(clock * 0.5 + lantern.phase) * 12;
                const flame = 0.82 + 0.18 * Math.sin(clock * 7 + lantern.phase * 5);
                const glow = context.createRadialGradient(x, lantern.y, 0, x, lantern.y, size * 3.4);
                glow.addColorStop(0, 'rgb(255 160 60 / 0.5)');
                glow.addColorStop(1, 'rgb(255 160 60 / 0)');
                context.globalAlpha = lantern.near * flame;
                context.fillStyle = glow;
                context.fillRect(x - size * 3.4, lantern.y - size * 3.4, size * 6.8, size * 6.8);
                const paper = context.createLinearGradient(0, lantern.y - size, 0, lantern.y + size);
                paper.addColorStop(0, '#d9480f');
                paper.addColorStop(1, '#ffe08a');
                context.fillStyle = paper;
                context.beginPath();
                context.moveTo(x - size * 0.5, lantern.y + size);
                context.bezierCurveTo(x - size * 1.1, lantern.y - size * 0.2, x - size * 0.8, lantern.y - size, x, lantern.y - size);
                context.bezierCurveTo(x + size * 0.8, lantern.y - size, x + size * 1.1, lantern.y - size * 0.2, x + size * 0.5, lantern.y + size);
                context.fill();
            }
            launch(seconds);
            fireworks.draw(context, seconds);
        },
    };
}

export const scenes: Record<FestivalId, (sky: Sky) => Scene> = { christmas: snow, newyear: newYear, uttarayan: kites, holi, navratri, diwali };
