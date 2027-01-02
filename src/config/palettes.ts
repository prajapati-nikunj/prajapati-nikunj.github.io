export interface Palette {
    /** Matches a [data-palette] block in styles/tokens.css. */
    id: string;
    name: string;
    /** Google Fonts families this palette needs. */
    fonts: string[];
}

/** The first palette is the default. */
export const palettes: Palette[] = [
    { id: 'cyan', name: 'Midnight and cyan', fonts: ['Space+Grotesk:wght@400..700', 'Inter:wght@400..700'] },
    { id: 'violet', name: 'Black and violet', fonts: ['Sora:wght@400..700', 'DM+Sans:wght@400..700'] },
    { id: 'orange', name: 'Charcoal and orange', fonts: ['Manrope:wght@400..700', 'Inter:wght@400..700'] },
    { id: 'emerald', name: 'Deep green', fonts: ['Plus+Jakarta+Sans:wght@400..700', 'Inter:wght@400..700'] },
    { id: 'white', name: 'White and royal blue', fonts: ['Outfit:wght@400..700', 'Inter:wght@400..700'] },
    { id: 'gold', name: 'Navy and gold', fonts: ['Playfair+Display:wght@400..700', 'Manrope:wght@400..700'] },
    { id: 'neon', name: 'Black, pink and blue', fonts: ['Outfit:wght@400..700', 'Space+Grotesk:wght@400..700'] },
];
