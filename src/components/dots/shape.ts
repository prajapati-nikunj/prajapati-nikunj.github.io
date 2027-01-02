export const DOTS = 1800;

/** The places of every dot, as x, y, z one after another. Shapes are about 1 from middle to edge, and y points down. */
export type Cloud = Float32Array;

export interface Shape {
    name: string;
    places: Cloud;
    /** Solid shapes turn all the way round. Flat ones only sway, so that they can always be read. */
    spins: boolean;
    /** How far the camera looks down on it. */
    pitch: number;
    /** Dots that ride on a moving wave. */
    waves?: boolean;
}

/** The same numbers on every visit, so a shape never comes out badly by chance. */
function dice(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export type Place = [x: number, y: number, z: number];

/** Fills a cloud by asking for one dot at a time. `part` runs from 0 to 1 and decides which part of the shape it is for. */
export function fill(seed: number, place: (part: number, roll: () => number) => Place): Cloud {
    const roll = dice(seed);
    const cloud = new Float32Array(DOTS * 3);
    for (let i = 0; i < DOTS; i++) cloud.set(place(i / DOTS, roll), i * 3);
    return cloud;
}

/** The height of the wave at a place and a moment, in seconds. */
export const swell = (x: number, z: number, time: number) => Math.sin(x * 4.2 + time * 1.7) * 0.15 + Math.sin(z * 4 - time * 1.1 + x) * 0.11;

/** Turns an icon on the page into a shape: two thin layers of evenly spaced dots, one behind the other. */
export function shapeOf(name: string, icon: SVGSVGElement): Shape {
    const { width, height } = icon.viewBox.baseVal;
    const longest = Math.max(width, height);
    const outline = new Path2D();
    icon.querySelectorAll('path').forEach((path) => outline.addPath(new Path2D(path.getAttribute('d')!)));

    /** The middles of all cells with ink in them, when the icon is laid on a grid this fine. */
    const cellsAt = (size: number) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const context = canvas.getContext('2d', { willReadFrequently: true })!;
        context.scale(size / longest, size / longest);
        context.translate((longest - width) / 2, (longest - height) / 2);
        context.fill(outline);
        const { data } = context.getImageData(0, 0, size, size);
        const cells: [number, number][] = [];
        for (let i = 0; i < size * size; i++) if (data[i * 4 + 3] > 110) cells.push([(((i % size) + 0.5) / size - 0.5) * 1.9, ((Math.floor(i / size) + 0.5) / size - 0.5) * 1.9]);
        return cells;
    };
    // The finest grid that the dots can fill
    let size = 24;
    while (size < 72 && cellsAt(size + 2).length * 2 <= DOTS) size += 2;
    const cells = cellsAt(size);
    return {
        name, spins: false, pitch: 0.1,
        places: fill(7, (part, roll) => {
            const i = Math.round(part * DOTS);
            // Every cell twice, front and back. What is left over doubles a few at random.
            const [x, y] = cells[i < cells.length * 2 ? i % cells.length : Math.floor(roll() * cells.length)];
            return [x, y, i < cells.length ? 0.09 : -0.09];
        }),
    };
}
