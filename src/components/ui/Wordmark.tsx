import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { useInView } from 'framer-motion';
import * as m from 'framer-motion/m';
import { useTheme } from '../../hooks/useTheme';

const SIZE = 200;
/** Large type needs tighter spacing than the font gives it. */
const TIGHTEN = 0.955;

/** One line of text drawn so that its ink touches both edges of the space, whatever the font. */
function FittedLine({ text, lit }: { text: string; lit: boolean }) {
    const ref = useRef<SVGTextElement>(null);
    const fill = useId();
    const { palette } = useTheme();
    const [fit, setFit] = useState({ length: 0, box: `0 ${-SIZE * 0.75} ${text.length * SIZE * 0.55} ${SIZE}` });

    useEffect(() => {
        let current = true;
        const { fontFamily, fontWeight } = getComputedStyle(ref.current!);
        const font = `${fontWeight} ${SIZE}px ${fontFamily}`;
        const measure = () => {
            const context = document.createElement('canvas').getContext('2d');
            if (!current || !context) return;
            context.font = font;
            const { width, actualBoundingBoxLeft: left, actualBoundingBoxRight: right, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = context.measureText(text);
            const length = width * TIGHTEN;
            setFit({ length, box: [-left, -up - 1, left + right - (width - length), up + down + 2].map((value) => value.toFixed(1)).join(' ') });
        };
        measure();
        // The font of a newly chosen theme can arrive after the theme itself.
        document.fonts.addEventListener('loadingdone', measure);
        document.fonts.load(font, text).then(measure, measure);
        return () => {
            current = false;
            document.fonts.removeEventListener('loadingdone', measure);
        };
    }, [text, palette.id]);

    return (
        <svg viewBox={fit.box} className="block w-full overflow-visible">
            <defs>
                <linearGradient id={fill}>
                    <stop style={{ stopColor: 'var(--g1)' }} /><stop offset=".5" style={{ stopColor: 'var(--g2)' }} /><stop offset="1" style={{ stopColor: 'var(--g3)' }} />
                </linearGradient>
            </defs>
            <text ref={ref} fill={lit ? `url(#${fill})` : 'var(--ink)'} textLength={fit.length || undefined} className="wordmark-text" fontSize={SIZE}>{text}</text>
        </svg>
    );
}

/** The name across the whole page, as a sign-off. Decoration only: the name is also in the line above it. */
export default function Wordmark({ first, last }: { first: string; last: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref, { once: true, amount: 0.35 });

    const follow = ({ clientX, clientY, currentTarget }: PointerEvent<HTMLDivElement>) => {
        const box = currentTarget.getBoundingClientRect();
        currentTarget.style.setProperty('--mx', `${((clientX - box.left) / box.width) * 100}%`);
        currentTarget.style.setProperty('--my', `${((clientY - box.top) / box.height) * 100}%`);
    };
    const rest = ({ currentTarget }: PointerEvent<HTMLDivElement>) => {
        currentTarget.style.removeProperty('--mx');
        currentTarget.style.removeProperty('--my');
    };

    return (
        <div ref={ref} aria-hidden data-seen={seen} onPointerMove={follow} onPointerLeave={rest} className="wordmark overflow-hidden px-4 pt-3 pb-5 select-none sm:px-8 sm:pb-8">
            <m.div initial={{ y: '45%', opacity: 0 }} animate={seen ? { y: 0, opacity: 1 } : undefined} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} className="grid">
                {[false, true].map((lit) => (
                    <div key={String(lit)} className={`[grid-area:1/1] ${lit ? 'wordmark-lit' : 'wordmark-base'}`}>
                        <div className="hidden sm:block"><FittedLine text={`${first} ${last}`} lit={lit} /></div>
                        <div className="grid gap-3 sm:hidden"><FittedLine text={first} lit={lit} /><FittedLine text={last} lit={lit} /></div>
                    </div>
                ))}
            </m.div>
        </div>
    );
}
