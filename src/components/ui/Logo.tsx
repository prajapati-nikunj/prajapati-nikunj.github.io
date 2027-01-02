import type { CSSProperties } from 'react';
import { slabs, VIEW_BOX } from '../../config/logo';

const points = (shape: number[][]) => shape.map((point) => point.join(',')).join(' ');

/** The NP mark in the text colour. The bowl of the P takes the colours of the theme. */
export default function Logo({ className = '' }: { className?: string }) {
    return (
        <svg viewBox={VIEW_BOX} className={`logo ${className}`} aria-hidden>
            <defs>
                <linearGradient id="logo-accent" x1="0" y1="1" x2="1" y2="0">
                    <stop style={{ stopColor: 'var(--g1)' }} />
                    <stop offset="1" style={{ stopColor: 'var(--g3)' }} />
                </linearGradient>
            </defs>
            <g strokeLinejoin="round" strokeWidth="5">
                {slabs.map(({ shape, from, accent }, order) => (
                    <polygon
                        key={order}
                        points={points(shape)}
                        className="logo-slab"
                        fill={accent ? 'url(#logo-accent)' : 'currentColor'}
                        stroke={accent ? 'url(#logo-accent)' : 'currentColor'}
                        style={{ '--x': `${from[0]}px`, '--y': `${from[1]}px`, '--i': order } as CSSProperties}
                    />
                ))}
            </g>
        </svg>
    );
}
