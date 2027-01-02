import { useRef, useState, type PointerEvent } from 'react';
import { prefersReducedMotion, readGradient, useCanvas } from '../../hooks/useCanvas';
import { useTheme } from '../../hooks/useTheme';
import { playEffect, playPlanet } from '../../lib/sound';
import { MOON, TAU, bodies, clamp, drawGlobe, ease, makeArt, mix, noise, type Art } from './art';

export interface SkillGroup {
    name: string;
    items: string[];
}

interface SkillGalaxyProps {
    groups: SkillGroup[];
    selected: number;
    onSelect: (group: number) => void;
    /** Stops every movement, after someone pressed pause. */
    frozen: boolean;
}

/** A point on the canvas. `scale` is pixels per scene unit there, and 0 behind the camera. */
interface Spot {
    x: number;
    y: number;
    scale: number;
    far: number;
}

interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

const LENS = 900;
/** Seconds to fly between two fields, and to fall into the galaxy on arrival. */
const FLIGHT = 2.1;
const ARRIVAL = 3.6;
const STARS = 320;
const ROCKS = 150;
const INK = '#f5f8ff';
const SPACE = '4 7 18';

/** Radians from one planet to the next. They line up on a spiral, and the stream of light follows it. */
const STEP = 0.95;
const orbitOf = (index: number) => (index < 1 ? 30 * Math.max(0, index) ** 0.8 : 30 + (index - 1) * 7);
/** How far the skills circle from the middle of their field. */
const moonOrbit = (index: number) => (index ? 4.7 : 18);
/** The first field is the sun and the others are planets. The last body is the moon, which is not for a field. */
export const bodyOf = (index: number) => (index ? 1 + ((index - 1) % (MOON - 1)) : 0);
/** The short way round from one angle to another. */
const shortWay = (angle: number) => angle - Math.round(angle / TAU) * TAU;
const overlap = (a: Box, b: Box) => Math.abs(a.x - b.x) < (a.width + b.width) / 2 && Math.abs(a.y - b.y) < (a.height + b.height) / 2;

/**
 * The skills as a solar system inside a galaxy: the first field is the sun, the others are its
 * planets, and their skills are moons. Choosing a field flies the camera there. Drag to look around.
 */
export default function SkillGalaxy({ groups, selected, onSelect, frozen }: SkillGalaxyProps) {
    const ref = useRef<HTMLCanvasElement>(null);
    const { palette } = useTheme();
    const [still] = useState(prefersReducedMotion);
    const art = useRef<{ palette: string; art: Art; family: string } | null>(null);
    const view = useRef({
        width: 0, height: 0, last: 0, clock: 0, arrival: 0,
        // The flight: where it started, where it goes and how far along it is.
        goal: selected, flight: 1, from: groups.map((_, i) => Number(i === selected)), weights: groups.map((_, i) => Number(i === selected)),
        heading: 0, fromHeading: 0, pull: 0, fromPull: 0,
        // Looking around, by dragging and by moving the pointer.
        yaw: 0, pitch: 0, lookX: 0, lookY: 0, aimX: 0, aimY: 0, hover: -1,
    });
    const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
    const targets = useRef<(Box & { group: number })[]>([]);
    const labels = useRef(groups.map(() => 0));
    const trails = useRef<{ x: number; y: number }[]>([]);

    useCanvas(ref, {
        smooth: true,
        resize: (width, height) => {
            Object.assign(view.current, { width, height });
            trails.current = [];
            if (art.current?.palette !== palette.id) {
                art.current = { palette: palette.id, art: makeArt(readGradient()), family: getComputedStyle(ref.current!).fontFamily };
                if (still) art.current.art.paintMore(Infinity);
            }
        },
        draw: (context, time) => {
            const v = view.current;
            const { width, height } = v;
            if (!width || !art.current) return;
            const { art: paint, family } = art.current;
            const { ramp } = paint;
            paint.paintMore(4);

            // Time
            const seconds = clamp((time - v.last) / 1000, 0, 0.05);
            v.last = time;
            if (!frozen && !still) v.clock += seconds;
            const { clock } = v;
            const turn = clock * 0.035;
            const angleOf = (index: number) => turn + index * STEP;

            // The flight
            if (v.goal !== selected) {
                Object.assign(v, { goal: selected, flight: 0, from: [...v.weights], fromHeading: v.heading, fromPull: v.pull });
                playEffect('whoosh');
                playPlanet(selected);
            }
            if (still) Object.assign(v, { flight: 1, arrival: 1 });
            v.flight = Math.min(1, v.flight + seconds / FLIGHT);
            // The fall into the galaxy waits until someone can see it.
            if (v.arrival > 0 || ref.current!.getBoundingClientRect().top < window.innerHeight * 0.7) v.arrival = Math.min(1, v.arrival + seconds / ARRIVAL);
            const gone = ease(v.flight);
            const distance = 1 - ease(ease(v.arrival));
            v.weights = v.from.map((weight, i) => mix(weight, Number(i === selected), gone));
            v.pull = v.fromPull * (1 - gone) + 4 * gone * (1 - gone);
            const goalHeading = angleOf(selected) + Math.PI + 0.45;
            v.heading = v.flight < 1 ? v.fromHeading + shortWay(goalHeading - v.fromHeading) * gone : goalHeading;
            if (!drag.current) {
                // Ease back, then come to a full stop.
                v.yaw = Math.abs(v.yaw) < 0.001 ? 0 : v.yaw * (1 - seconds * 0.7);
                v.pitch = Math.abs(v.pitch) < 0.001 ? 0 : v.pitch * (1 - seconds * 0.7);
            }
            v.lookX = Math.abs(v.aimX - v.lookX) < 0.002 ? v.aimX : mix(v.lookX, v.aimX, seconds * 3);
            v.lookY = Math.abs(v.aimY - v.lookY) < 0.002 ? v.aimY : mix(v.lookY, v.aimY, seconds * 3);

            // The camera
            const small = width < 560;
            const reach = Math.min(285, width * 0.33, height * 0.47);
            const eye = { x: 0, z: 0, back: v.pull * 1.35 + distance * 3.3, tilt: v.pull * 0.34 + distance * 0.62 + v.pitch + v.lookY * 0.05 };
            v.weights.forEach((weight, i) => {
                eye.x += weight * orbitOf(i) * Math.cos(angleOf(i));
                eye.z += weight * orbitOf(i) * Math.sin(angleOf(i));
                eye.back += weight * Math.log((LENS * moonOrbit(i)) / reach);
                eye.tilt += weight * (i ? 0.24 : 0.46);
            });
            const back = Math.exp(eye.back);
            const facing = v.heading + v.yaw + v.lookX * 0.09;
            const [cos, sin, tiltCos, tiltSin] = [Math.cos(facing), Math.sin(facing), Math.cos(eye.tilt), Math.sin(eye.tilt)];
            // On wide screens the list of fields lies over the left side, so the middle moves out of its way.
            const middle = { x: width / 2 + (width < 1000 ? 0 : 130), y: height * 0.49 };
            /** `side`, `up` and `near` move a point across the picture instead of through the scene. */
            const project = (x: number, y: number, z: number, side = 0, up = 0, near = 0): Spot => {
                const dx = x - eye.x;
                const dz = z - eye.z;
                const depth = dx * cos + dz * sin;
                const far = back + depth * tiltCos - y * tiltSin - near;
                const scale = far > back * 0.1 ? LENS / far : 0;
                return { x: middle.x + (dz * cos - dx * sin + side) * scale, y: middle.y - (depth * tiltSin + y * tiltCos + up) * scale, scale, far };
            };
            /** Things between the camera and the chosen field fade, so they never block it. */
            const clear = (far: number) => clamp((far / back - 0.3) * 2.4);

            const stamp = (image: HTMLCanvasElement, x: number, y: number, wide: number, high = wide) => context.drawImage(image, x - wide, y - high, wide * 2, high * 2);
            const circle = (x: number, y: number, radius: number) => {
                context.beginPath();
                context.arc(x, y, radius, 0, TAU);
            };

            // Deep space
            const sky = context.createRadialGradient(middle.x, height * 0.42, 0, middle.x, height * 0.42, Math.max(width, height) * 0.7);
            paint.sky.forEach((colour, i) => sky.addColorStop(i / 2, colour));
            context.globalAlpha = 1;
            context.fillStyle = sky;
            context.fillRect(0, 0, width, height);
            context.globalCompositeOperation = 'lighter';

            // The galaxy lies in the same plane as the planets, with the sun at its core.
            const depth = -eye.x * cos - eye.z * sin;
            const hold = LENS / Math.max(back + depth * tiltCos, back * 0.6);
            const core = {
                x: middle.x + clamp((eye.x * sin - eye.z * cos) * hold, -width * 0.62, width * 0.62),
                y: middle.y - clamp(depth * tiltSin * hold, -height * 0.5, height * 0.5),
            };
            const spread = Math.min(width, height * 1.5) * 0.7 * clamp((60 / back) ** 0.42, 0.42, 1.55);
            context.save();
            context.translate(core.x, core.y);
            context.scale(1, Math.max(0.3, tiltSin));
            context.rotate(turn * 0.8 - facing);
            context.globalAlpha = 0.8 + 0.2 * distance;
            stamp(paint.gas, 0, 0, spread);
            context.globalAlpha = clamp((back - 25) / 90);
            stamp(paint.stars, 0, 0, spread);
            context.restore();

            // Stars leave a streak while the camera flies.
            for (let i = 0; i < STARS; i++) {
                const out = 40 + 330 * noise(i + 2);
                const around = noise(i + 60) * TAU;
                const star = project(Math.cos(around) * out, (noise(i + 140) - 0.45) * 230, Math.sin(around) * out);
                const before = trails.current[i];
                trails.current[i] = star;
                if (!star.scale || star.x < -40 || star.x > width + 40 || star.y < -40 || star.y > height + 40) continue;
                const size = 0.6 + 1.3 * noise(i + 210) ** 4;
                context.globalAlpha = (0.3 + 0.6 * noise(i + 330)) * (0.75 + 0.25 * Math.sin(clock * 1.7 + i)) * clamp(star.far / 40);
                context.fillStyle = context.strokeStyle = i % 3 ? INK : ramp[i % ramp.length];
                const [moveX, moveY] = before ? [star.x - before.x, star.y - before.y] : [0, 0];
                const speed = Math.hypot(moveX, moveY);
                if (speed > 1.6 && speed < 120) {
                    context.lineWidth = size;
                    context.beginPath();
                    context.moveTo(star.x, star.y);
                    context.lineTo(star.x - moveX * 2.6, star.y - moveY * 2.6);
                    context.stroke();
                } else {
                    circle(star.x, star.y, size);
                    context.fill();
                }
            }

            // Orbits, brighter near their planet
            context.lineWidth = 1;
            groups.forEach((_, i) => {
                if (!i) return;
                const steps = 100;
                let from = project(Math.cos(angleOf(i)) * orbitOf(i), 0, Math.sin(angleOf(i)) * orbitOf(i));
                context.strokeStyle = paint.tints[bodyOf(i)];
                for (let s = 1; s <= steps; s++) {
                    const angle = angleOf(i) - (s / steps) * TAU;
                    const to = project(Math.cos(angle) * orbitOf(i), 0, Math.sin(angle) * orbitOf(i));
                    if (from.scale && to.scale) {
                        context.globalAlpha = (0.13 + 0.5 * (1 - s / steps) ** 3) * clear(to.far) * (1 - distance);
                        context.beginPath();
                        context.moveTo(from.x, from.y);
                        context.lineTo(to.x, to.y);
                        context.stroke();
                    }
                    from = to;
                }
            });

            // A belt of rocks between two of the orbits
            context.fillStyle = INK;
            for (let i = 0; i < ROCKS; i++) {
                const out = orbitOf(4.5) + (noise(i + 9) - 0.5) * 3;
                const angle = noise(i + 500) * TAU + turn * 1.6;
                const rock = project(Math.cos(angle) * out, (noise(i + 700) - 0.5) * 1.4, Math.sin(angle) * out);
                if (!rock.scale) continue;
                context.globalAlpha = 0.5 * noise(i + 900) * clear(rock.far) * (1 - distance);
                circle(rock.x, rock.y, clamp(rock.scale * 0.09, 0.5, 2.4));
                context.fill();
            }

            // The stream of light that starts in the sun and runs through every planet
            const streamAt = (along: number) => {
                const angle = angleOf(along);
                return project(Math.cos(angle) * orbitOf(along), 0, Math.sin(angle) * orbitOf(along));
            };
            const end = groups.length - 1;
            let from = streamAt(0);
            for (let s = 1; s <= end * 32; s++) {
                const along = s / 32;
                const to = streamAt(along);
                if (from.scale && to.scale) {
                    const seen = clear(to.far) * (1 - distance);
                    const surge = 0.5 + 0.5 * Math.sin(along * 5 - clock * 2.4);
                    context.strokeStyle = ramp[Math.min(11, Math.floor((along / end) * 12))];
                    context.beginPath();
                    context.moveTo(from.x, from.y);
                    context.lineTo(to.x, to.y);
                    context.globalAlpha = seen * (0.035 + 0.04 * surge);
                    for (const glow of [1, 0.72, 0.48, 0.26]) {
                        context.lineWidth = clamp(to.scale * 0.5, 3, 30) * glow;
                        context.stroke();
                    }
                    context.globalAlpha = seen * (0.35 + 0.45 * surge);
                    context.lineWidth = clamp(to.scale * 0.045, 0.8, 2.6);
                    context.stroke();
                }
                from = to;
            }
            for (let i = 0; i < end * 2; i++) {
                const along = (i / 2 + clock * 0.32) % end;
                const pulse = streamAt(along);
                if (!pulse.scale) continue;
                context.globalAlpha = clear(pulse.far) * (1 - distance) * clamp(along * 3) * clamp((end - along) * 3);
                stamp(paint.spark, pulse.x, pulse.y, clamp(pulse.scale * 0.36, 4, 20));
            }
            context.globalCompositeOperation = 'source-over';

            // Bodies, the farthest first
            const sun = project(0, 0, 0);
            const queue: { far: number; draw: () => void }[] = [];
            const names: (() => void)[] = [];
            const taken: Box[] = [];
            targets.current = [];

            const globe = (kind: number, spot: Spot, radius: number, alpha: number) => {
                const { tilt } = bodies[kind];
                const shines = kind === 0;
                const texture = paint.textures[kind];
                context.save();
                context.globalAlpha = alpha;
                context.translate(spot.x, spot.y);
                circle(0, 0, radius);
                context.fillStyle = paint.tints[kind];
                if (!texture || radius < 5) context.fill();
                context.clip();
                if (texture && radius >= 5) {
                    context.rotate(tilt);
                    drawGlobe(context, texture, radius, clock * (shines ? 0.12 : 0.3) + kind);
                    context.rotate(-tilt);
                }
                if (!shines) {
                    context.rotate(Math.atan2(sun.y - spot.y, sun.x - spot.x));
                    stamp(paint.night, 0, 0, radius * 1.01);
                    context.globalCompositeOperation = 'lighter';
                    stamp(paint.rim, 0, 0, radius);
                }
                context.restore();
            };

            const rings = (kind: number, spot: Spot, radius: number, alpha: number, front: boolean) => {
                context.save();
                context.translate(spot.x, spot.y);
                context.rotate(bodies[kind].tilt);
                context.strokeStyle = paint.tints[kind];
                const { at, width: wide } = bodies[kind].rings!;
                context.lineWidth = Math.max(0.6, radius * wide);
                at.forEach((out, i) => {
                    context.globalAlpha = alpha * (0.3 + 0.5 * noise(i + 31));
                    context.beginPath();
                    context.ellipse(0, 0, radius * out, radius * out * 0.27, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
                    context.stroke();
                });
                context.restore();
            };

            const drawSun = (radius: number) => {
                const pulse = 1 + 0.03 * Math.sin(clock * 1.3);
                context.globalCompositeOperation = 'lighter';
                context.globalAlpha = 0.85;
                stamp(paint.corona, sun.x, sun.y, radius * 3.5 * pulse);
                [0.05, -0.036].forEach((speed) => {
                    context.save();
                    context.translate(sun.x, sun.y);
                    context.rotate(clock * speed);
                    stamp(paint.rays, 0, 0, radius * 3.3);
                    context.restore();
                });
                context.globalCompositeOperation = 'source-over';
                globe(0, sun, radius, 1 - distance);
                context.globalCompositeOperation = 'lighter';
                context.globalAlpha = 0.6;
                stamp(paint.corona, sun.x, sun.y, radius * 1.55);
                context.globalAlpha = 0.3;
                stamp(paint.flare, sun.x, sun.y, radius * 8, radius * 0.16);
                context.globalCompositeOperation = 'source-over';
            };

            const measure = (text: string, size: number, weight: number) => {
                context.font = `${weight} ${size}px ${family}`;
                return context.measureText(text).width;
            };
            /** Keeps a label inside the picture. */
            const inside = (x: number, wide: number) => clamp(x, wide / 2 + 10, width - wide / 2 - 10);
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.lineJoin = 'round';

            groups.forEach((group, i) => {
                const kind = bodyOf(i);
                const spot = i ? project(Math.cos(angleOf(i)) * orbitOf(i), 0, Math.sin(angleOf(i)) * orbitOf(i)) : sun;
                if (!spot.scale) return;
                const open = ease(clamp(v.weights[i] * 1.6 - 0.6)) * (1 - distance);
                const seen = Math.max(open, clear(spot.far) * (i ? 1 - distance : 1));
                const radius = bodies[kind].size * spot.scale * (v.hover === i && open < 0.5 ? 1.12 : 1);
                if (seen < 0.01 || spot.x < -radius * 4 || spot.x > width + radius * 4) return;
                targets.current.push({ group: i, x: spot.x, y: spot.y, width: Math.max(44, radius * 2), height: Math.max(44, radius * 2) });

                queue.push({
                    far: spot.far,
                    draw: () => {
                        if (!i) return drawSun(radius);
                        context.globalCompositeOperation = 'lighter';
                        context.globalAlpha = seen * 0.7;
                        stamp(paint.halos[kind], spot.x, spot.y, radius * 1.65);
                        context.globalCompositeOperation = 'source-over';
                        if (bodies[kind].rings) rings(kind, spot, radius, seen, false);
                        globe(kind, spot, radius, seen);
                        if (bodies[kind].rings) rings(kind, spot, radius, seen, true);
                    },
                });

                // Its skills
                const place = { x: i ? Math.cos(angleOf(i)) * orbitOf(i) : 0, z: i ? Math.sin(angleOf(i)) * orbitOf(i) : 0 };
                const lean = 0.6 + v.pitch * 0.5;
                const moonAt = (angle: number) => {
                    const out = moonOrbit(i) * open;
                    return project(place.x, 0, place.z, Math.cos(angle) * out, -Math.sin(angle) * out * Math.sin(lean), Math.sin(angle) * out * Math.cos(lean));
                };
                if (open > 0.02) {
                    context.strokeStyle = ramp[10];
                    context.lineWidth = 1;
                    context.globalAlpha = open * 0.4;
                    context.beginPath();
                    for (let s = 0; s <= 72; s++) {
                        const p = moonAt((s / 72) * TAU);
                        context.lineTo(p.x, p.y);
                    }
                    context.stroke();
                    group.items.forEach((label, order) => {
                        const angle = clock * 0.13 - v.yaw + (order / group.items.length) * TAU + 0.35;
                        const moon = moonAt(angle);
                        const near = (Math.sin(angle) + 1) / 2;
                        const size = (small ? 5 : 9) + near * (small ? 3 : 5);
                        queue.push({
                            far: moon.far,
                            draw: () => {
                                context.globalCompositeOperation = 'lighter';
                                context.globalAlpha = open * 0.6;
                                stamp(paint.halos[kind], moon.x, moon.y, size * 2.3);
                                context.globalCompositeOperation = 'source-over';
                                globe(MOON, moon, size, open);
                            },
                        });
                        if (small) return;
                        const wide = measure(label, 14, 500) + 20;
                        const box = { x: inside(moon.x, wide), y: moon.y + size + 19, width: wide, height: 27 };
                        // Labels wait until the moons have spread out.
                        const shown = clamp(open * 2.5 - 1.5);
                        if (!shown) return;
                        taken.push(box);
                        taken.push({ x: moon.x, y: moon.y, width: size * 2 + 6, height: size * 2 + 6 });
                        names.push(() => {
                            context.globalAlpha = shown * (0.72 + near * 0.28);
                            context.beginPath();
                            context.roundRect(box.x - wide / 2, box.y - 13.5, wide, 27, 9);
                            context.fillStyle = `rgb(${SPACE} / 0.78)`;
                            context.fill();
                            context.strokeStyle = ramp[10];
                            context.lineWidth = 1;
                            context.globalAlpha *= 0.3 + near * 0.4;
                            context.stroke();
                            context.globalAlpha = shown * (0.8 + near * 0.2);
                            context.fillStyle = INK;
                            context.font = `500 14px ${family}`;
                            context.fillText(label, box.x, box.y + 1);
                        });
                    });
                }

                // Its name. The other fields only show theirs where there is room.
                const large = small ? 17 : 21;
                const size = mix(13, large, open);
                const wide = measure(group.name, size, 600);
                const box = { x: inside(spot.x, wide), y: spot.y + radius + (i ? 10 : 14) + size * 0.7, width: wide + 14, height: size + 12 };
                names[open > 0.5 ? 'unshift' : 'push'](() => {
                    const free = open > 0.5 || !taken.some((other) => overlap(other, box));
                    const wanted = free && spot.y < height - 20 && spot.x > 0 && spot.x < width ? 1 : 0;
                    labels.current[i] = still ? wanted : labels.current[i] + (wanted - labels.current[i]) * Math.min(1, seconds * 7);
                    if (free) taken.push(box);
                    context.globalAlpha = labels.current[i] * seen * (1 - distance) * (open > 0.5 || v.hover === i ? 1 : 0.8);
                    context.font = `600 ${size}px ${family}`;
                    context.lineWidth = 5;
                    context.strokeStyle = `rgb(${SPACE} / 0.7)`;
                    context.strokeText(group.name, box.x, box.y);
                    context.fillStyle = INK;
                    context.fillText(group.name, box.x, box.y);
                });
            });

            queue.sort((a, b) => b.far - a.far).forEach((body) => body.draw());
            names.forEach((write) => write());
            context.globalAlpha = 1;
        },
    }, still ? `${palette.id}-${selected}` : palette.id);

    const fieldAt = (event: PointerEvent<HTMLCanvasElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        const hits = targets.current.filter((t) => Math.abs(t.x - x) < t.width / 2 && Math.abs(t.y - y) < t.height / 2);
        return hits.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]?.group;
    };

    const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
        const v = view.current;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.pointerType === 'mouse') {
            v.aimX = ((event.clientX - box.left) / box.width) * 2 - 1;
            v.aimY = ((event.clientY - box.top) / box.height) * 2 - 1;
        }
        if (drag.current) {
            const [x, y] = [event.clientX - drag.current.x, event.clientY - drag.current.y];
            drag.current = { x: event.clientX, y: event.clientY, moved: drag.current.moved + Math.abs(x) + Math.abs(y) };
            v.yaw = clamp(v.yaw - x * 0.005, -0.9, 0.9);
            v.pitch = clamp(v.pitch + y * 0.004, -0.12, 0.7);
        }
        v.hover = drag.current ? -1 : fieldAt(event) ?? -1;
        event.currentTarget.style.cursor = drag.current ? 'grabbing' : v.hover >= 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
        const clicked = drag.current && drag.current.moved < 6 ? fieldAt(event) : undefined;
        drag.current = null;
        if (clicked !== undefined) onSelect(clicked);
    };

    // The same skills are listed as text beside the canvas, so it is hidden from screen readers.
    return (
        <canvas
            ref={ref}
            aria-hidden
            className="block h-[350px] w-full touch-pan-y md:h-[640px] lg:h-[max(640px,min(780px,88svh))]"
            onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY, moved: 0 };
            }}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
                drag.current = null;
            }}
            onPointerLeave={() => Object.assign(view.current, { hover: -1, aimX: 0, aimY: 0 })}
        />
    );
}
