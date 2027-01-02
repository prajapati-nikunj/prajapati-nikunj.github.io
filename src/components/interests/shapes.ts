export interface Point {
    x: number;
    y: number;
}

export const shapeNames = ['Circle', 'Box', 'Triangle', 'Line'] as const;
export type ShapeName = (typeof shapeNames)[number];

export interface Guess {
    /** Null when nothing fits well enough to say so. */
    name: ShapeName | null;
    /** How sure it is of each shape, from 0 to 1, adding up to 1. */
    scores: Record<ShapeName, number>;
}

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const turn = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** The outline a rubber band would take around the points. */
function hullOf(points: Point[]) {
    const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
    const half = (list: Point[]) => {
        const side: Point[] = [];
        for (const point of list) {
            while (side.length > 1 && turn(side[side.length - 2], side[side.length - 1], point) <= 0) side.pop();
            side.push(point);
        }
        return side.slice(0, -1);
    };
    return [...half(sorted), ...half(sorted.reverse())];
}

/** The largest triangle that fits inside the outline. */
function largestTriangle(hull: Point[]) {
    let best = 0;
    for (let i = 0; i < hull.length; i++)
        for (let j = i + 1; j < hull.length; j++)
            for (let k = j + 1; k < hull.length; k++) best = Math.max(best, Math.abs(turn(hull[i], hull[j], hull[k])) / 2);
    return best;
}

/** The smallest box, at any angle, that the outline fits into. */
function smallestBox(hull: Point[]) {
    let best = Infinity;
    hull.forEach((from, i) => {
        const to = hull[(i + 1) % hull.length];
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        const along = hull.map((p) => p.x * cos + p.y * sin);
        const across = hull.map((p) => p.y * cos - p.x * sin);
        best = Math.min(best, (Math.max(...along) - Math.min(...along)) * (Math.max(...across) - Math.min(...across)));
    });
    return best;
}

/**
 * Where each closed shape sits by two measurements that ignore its size and its angle:
 * how much of it one triangle can fill, and how much of its tightest box it fills.
 */
const typical: Record<Exclude<ShapeName, 'Line'>, [number, number]> = { Circle: [0.42, 0.79], Box: [0.53, 0.95], Triangle: [0.9, 0.55] };

/** Names a hand-drawn shape by comparing its proportions with typical ones. Null when there is too little to go on. */
export function recognise(points: Point[]): Guess | null {
    const length = points.reduce((sum, point, i) => (i ? sum + gap(point, points[i - 1]) : 0), 0);
    if (points.length < 2 || length < 40) return null;

    // At most 60 points, which is plenty for an outline and keeps the search small.
    const hull = hullOf(points.filter((_, i) => i % Math.ceil(points.length / 60) === 0 || i === points.length - 1));
    const around = hull.reduce((sum, point, i) => sum + gap(point, hull[(i + 1) % hull.length]), 0);
    const area = Math.abs(hull.reduce((sum, a, i) => sum + a.x * hull[(i + 1) % hull.length].y - hull[(i + 1) % hull.length].x * a.y, 0)) / 2;
    const ends = gap(points[0], points[points.length - 1]);
    const roundness = (4 * Math.PI * area) / around ** 2;
    const straight = ends / length > 0.9 && roundness < 0.35;

    const measured = hull.length > 2 ? [largestTriangle(hull) / area, area / smallestBox(hull)] : [0, 0];
    const fit = (name: keyof typeof typical) => {
        const away = Math.hypot(measured[0] - typical[name][0], measured[1] - typical[name][1]);
        return straight ? 0.02 : Math.exp(-((away / 0.11) ** 2)) + 0.01;
    };
    const raw: Record<ShapeName, number> = { Circle: fit('Circle'), Box: fit('Box'), Triangle: fit('Triangle'), Line: straight ? 1 : 0.01 };
    const total = shapeNames.reduce((sum, name) => sum + raw[name], 0);
    const scores = Object.fromEntries(shapeNames.map((name) => [name, raw[name] / total])) as Guess['scores'];
    const best = shapeNames.reduce((a, b) => (scores[b] > scores[a] ? b : a));

    // A scribble goes over itself, and a half-finished outline leaves its ends far apart.
    const messy = length / around > 1.5 || (!straight && ends / length > 0.3);
    return { name: messy || scores[best] < 0.5 || raw[best] < 0.2 ? null : best, scores };
}

/** A slightly shaky example of a shape, for people who would rather watch than draw. */
export function example(name: ShapeName, width: number, height: number, random = Math.random): Point[] {
    const size = Math.min(width, height) * 0.34;
    const tilt = (random() - 0.5) * 0.35;
    const corners: Record<ShapeName, Point[]> = {
        Circle: Array.from({ length: 41 }, (_, i) => ({ x: Math.cos((i / 40) * Math.PI * 2), y: Math.sin((i / 40) * Math.PI * 2) })),
        Box: [{ x: -1.15, y: -0.8 }, { x: 1.15, y: -0.8 }, { x: 1.15, y: 0.8 }, { x: -1.15, y: 0.8 }, { x: -1.15, y: -0.8 }],
        Triangle: [{ x: 0, y: -1 }, { x: 1.1, y: 0.8 }, { x: -1.1, y: 0.8 }, { x: 0, y: -1 }],
        Line: [{ x: -1.3, y: 0.3 }, { x: 1.3, y: -0.3 }],
    };
    const shake = () => (random() - 0.5) * size * 0.035;
    return corners[name].flatMap((from, i, all) => {
        const to = all[i + 1];
        if (!to) return [];
        const steps = Math.max(2, Math.round(Math.hypot(to.x - from.x, to.y - from.y) * 10));
        return Array.from({ length: steps }, (_, s) => {
            const x = from.x + ((to.x - from.x) * s) / steps;
            const y = from.y + ((to.y - from.y) * s) / steps;
            return { x: width / 2 + (x * Math.cos(tilt) - y * Math.sin(tilt)) * size + shake(), y: height / 2 + (x * Math.sin(tilt) + y * Math.cos(tilt)) * size + shake() };
        });
    });
}
