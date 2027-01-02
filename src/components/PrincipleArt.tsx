import type { CSSProperties, ReactNode } from 'react';

const at = (values: Record<string, string | number>) => values as CSSProperties;

/** Requests travel inwards. The outer rings turn and change, the domain in the middle does not. */
const cleanArchitecture = (
    <>
        <circle cx="120" cy="60" r="52" className="pa-ring" strokeDasharray="70 12" style={at({ '--turn': '360deg', '--t': '16s' })} />
        <circle cx="120" cy="60" r="35" className="pa-ring" strokeDasharray="46 9" style={at({ '--turn': '-360deg', '--t': '12s' })} />
        <circle cx="120" cy="60" r="17" className="pa-fill" />
        {[0, 90, 180, 270].map((angle, i) => (
            <g key={angle} transform={`rotate(${angle + 45} 120 60)`}>
                <circle cx="172" cy="60" r="3.6" className="pa-dot pa-inward" style={at({ '--i': i })} />
            </g>
        ))}
        {/* Names for the rings, where the picture is large enough to read them */}
        <g className="pa-label max-lg:hidden">
            <path d="M160 27H178M153 48H178M137 60" />
            <text x="181" y="27">Screens, data</text>
            <text x="181" y="48">Use cases</text>
            <text x="120" y="60" className="pa-core">Domain</text>
        </g>
    </>
);

/** Five blocks, each with one job, that lock together. */
const solid = [...'SOLID'].map((letter, i) => (
    <g key={i} className="pa-drop" style={at({ '--i': i })}>
        <rect x={27 + i * 38} y="42" width="34" height="38" rx="8" className={i % 2 ? 'pa-soft' : 'pa-fill'} />
        <text x={44 + i * 38} y="62" className={i % 2 ? 'pa-text' : 'pa-text pa-on'}>{letter}</text>
    </g>
));

/** Three copies of the same thing become one. */
const kiss = (
    <>
        {[-1, 1].map((side) => (
            <g key={side} className="pa-merge" style={at({ '--x': `${side * 68}px` })}>
                <rect x="94" y="34" width="52" height="52" rx="12" className="pa-soft" />
            </g>
        ))}
        <g className="pa-one">
            <rect x="94" y="34" width="52" height="52" rx="12" className="pa-fill" />
            <path d="m109 60 8 8 15-16" className="pa-tick" />
        </g>
    </>
);

/** Loose parts come together as a finished card. */
const atomic = (
    <>
        <rect x="76" y="20" width="88" height="80" rx="13" className="pa-soft pa-card" />
        <circle cx="94" cy="40" r="9" className="pa-fill pa-part" style={at({ '--x': '-62px', '--y': '14px', '--i': 0 })} />
        <rect x="110" y="32" width="42" height="7" rx="3.5" className="pa-ink pa-part" style={at({ '--x': '52px', '--y': '-14px', '--i': 1 })} />
        <rect x="110" y="44" width="28" height="6" rx="3" className="pa-mute pa-part" style={at({ '--x': '70px', '--y': '12px', '--i': 2 })} />
        <rect x="85" y="62" width="70" height="28" rx="8" className="pa-accent pa-part" style={at({ '--x': '-58px', '--y': '24px', '--i': 3 })} />
    </>
);

/** Every frame stays under the line. */
const performance = (
    <>
        <path d="M22 32H218" className="pa-limit" />
        {[0.5, 0.62, 0.45, 0.7, 0.55, 0.8, 0.48, 0.6, 0.52, 0.72, 0.5, 0.58].map((height, i) => (
            <rect key={i} x={24 + i * 16.4} y={98 - height * 66} width="10" height={height * 66} rx="4" className={i === 5 ? 'pa-accent pa-bar' : 'pa-fill pa-bar'} style={at({ '--i': i, '--h': 0.55 + ((i * 7) % 5) / 11 })} />
        ))}
    </>
);

/** Text that grows and focus that moves, both part of the design. */
const accessible = (
    <>
        <text x="58" y="62" className="pa-text pa-grow">Aa</text>
        {[0, 1, 2].map((i) => <rect key={i} x="112" y={22 + i * 28} width="100" height="20" rx="7" className={i ? 'pa-soft' : 'pa-fill'} />)}
        <rect x="107.500" y="17.500" width="109" height="29" rx="11" className="pa-focus" />
    </>
);

const art: Record<string, ReactNode> = {
    'Clean Architecture': cleanArchitecture,
    SOLID: solid,
    'KISS and DRY': kiss,
    'Atomic components': atomic,
    'Performance and scale': performance,
    'Accessible and maintainable': accessible,
};

/** A small moving picture of a principle. It says what the text beside it says, so it is hidden from screen readers. */
export default function PrincipleArt({ title }: { title: string }) {
    return <svg viewBox="0 0 240 120" className="pa size-full" aria-hidden>{art[title]}</svg>;
}
