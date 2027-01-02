import type { CSSProperties } from 'react';
import './journey.css';

const at = (values: Record<string, string | number>) => values as CSSProperties;

/** Where the four other phones stand: first as one family of apps, then around the platform they share. */
const family = [
    { side: -2, x: -116, y: -84 },
    { side: -1, x: 116, y: -84 },
    { side: 1, x: -116, y: 84 },
    { side: 2, x: 116, y: 84 },
];

/**
 * One phone that lives through the whole story. Alone at first, then one of many, then a part of a platform,
 * and in the end it looks at the world. `step` is the chapter, and CSS moves everything between them.
 */
export default function JourneyScene({ step }: { step: number }) {
    return (
        <svg viewBox="0 0 480 400" data-step={step} className="jo size-full" aria-hidden>
            {/* Chapter 3: what connects them */}
            <g className="jo-links">
                {family.map(({ side, x, y }) => <path key={side} d={`M240 200 ${240 + x} ${200 + y}`} pathLength="1" />)}
            </g>

            {family.map(({ side, x, y }) => (
                <g key={side} className="jo-copy" style={at({ '--side': side, '--x': `${x}px`, '--y': `${y}px`, '--i': Math.abs(side) })}>
                    <rect x="200" y="120" width="80" height="160" rx="15" className="jo-body" />
                    <rect x="207" y="127" width="66" height="40" rx="9" className={`jo-brand jo-brand-${side + 2}`} />
                    {[178, 198, 218, 238].map((top, i) => <rect key={top} x="207" y={top} width={i % 2 ? 46 : 66} height="11" rx="5.500" className="jo-soft" />)}
                </g>
            ))}

            {/* Chapter 4: the thing being measured */}
            <g className="jo-world">
                <path d="M300 262 364 232 428 262 364 294Z" className="jo-top" />
                <path d="M300 262V326L364 358V294Z" className="jo-left" />
                <path d="M428 262V326L364 358V294Z" className="jo-right" />
                <path d="M290 244v-22h22M438 244v-22h-22M290 344v22h22M438 344v22h-22" className="jo-frame" />
                <path d="M206 168 300 262M206 232 364 358" className="jo-ray" />
                <g className="jo-note">
                    <rect x="304" y="160" width="120" height="40" rx="13" className="jo-body" />
                    <circle cx="325" cy="180" r="8" className="jo-accent" />
                    <path d="m321.500 180 2.500 2.800 4.700-5.300" className="jo-tick" />
                    <rect x="342" y="170" width="68" height="7" rx="3.500" className="jo-ink" />
                    <rect x="342" y="183" width="44" height="7" rx="3.500" className="jo-mute" />
                </g>
            </g>

            {/* The phone itself */}
            <g className="jo-hero">
                <rect x="184" y="88" width="112" height="224" rx="21" className="jo-body" />
                <rect x="222" y="97" width="36" height="8" rx="4" className="jo-island" />
                <g className="jo-screen jo-screen-0">
                    <rect x="195" y="116" width="58" height="9" rx="4.500" className="jo-ink" />
                    {[138, 176, 214].map((top, i) => (
                        <g key={top} className="jo-item" style={at({ '--i': i })}>
                            <rect x="195" y={top} width="90" height="30" rx="9" className="jo-soft" />
                            <circle cx="211" cy={top + 15} r="8" className={i === 1 ? 'jo-accent' : 'jo-main'} />
                            <rect x="226" y={top + 8} width={i === 1 ? 32 : 42} height="5.500" rx="2.700" className="jo-ink" />
                            <rect x="226" y={top + 17} width="24" height="5" rx="2.500" className="jo-mute" />
                        </g>
                    ))}
                    <rect x="195" y="268" width="90" height="28" rx="10" className="jo-main" />
                    <rect x="220" y="279" width="40" height="6" rx="3" className="jo-on" />
                </g>
                <g className="jo-screen jo-screen-1">
                    <rect x="195" y="114" width="90" height="56" rx="12" className="jo-main" />
                    {[184, 210, 236, 262].map((top, i) => <rect key={top} x="195" y={top} width={i % 2 ? 62 : 90} height="15" rx="7.500" className="jo-soft" />)}
                </g>
                <g className="jo-screen jo-screen-2">
                    {[0, 1, 2].map((i) => <rect key={i} x={205 + i * 7} y={172 + i * 24} width={70 - i * 14} height="16" rx="6" className={i === 1 ? 'jo-accent' : 'jo-main'} />)}
                </g>
                <g className="jo-screen jo-screen-3">
                    <path d="M208 196 240 180 272 196 240 212ZM208 196v36l32 16 32-16v-36M240 212v36" className="jo-mesh" />
                    {[[208, 196], [240, 180], [272, 196], [240, 212], [208, 232], [240, 248], [272, 232]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.200" className="jo-accent" />)}
                    <rect x="212" y="274" width="56" height="18" rx="9" className="jo-main" />
                    <rect x="226" y="280.500" width="28" height="5" rx="2.500" className="jo-on" />
                </g>
            </g>
        </svg>
    );
}
