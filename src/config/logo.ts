interface Slab {
    shape: number[][];
    /** Where the slab slides in from, in the units of the mark. */
    from: [number, number];
    accent?: boolean;
}

/**
 * The NP mark as four slabs. Every slanted cut is 60 degrees and every gap is the same width.
 * The right stem belongs to both letters, and the last slab closes the P.
 * Used by the header, and by scripts/share-files.mjs for the browser icons.
 */
export const slabs: Slab[] = [
    { shape: [[0, 19], [15, 45], [15, 80], [0, 80]], from: [0, 26] },
    { shape: [[0, 0], [17, 0], [63.2, 80], [46.2, 80]], from: [-14, -24] },
    { shape: [[48.2, 0], [63.2, 0], [63.2, 61], [48.2, 35]], from: [0, -26] },
    { shape: [[72.7, 0], [92, 0], [105, 22.5], [92, 45], [72.7, 45]], from: [26, 0], accent: true },
];

/** Tight around the mark, with room for the rounded corners. */
export const VIEW_BOX = '-3 -3 111 86';
