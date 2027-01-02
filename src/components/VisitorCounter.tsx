import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import Crowd from './Crowd';

const hasKeys = Boolean(import.meta.env.VITE_FIREBASE_PROJECT_ID);
/** The keys live in GitHub, so a local run shows a made-up number. */
const isPreview = import.meta.env.DEV && !hasKeys;
const SAMPLE = 1234;

/** Firebase loads only after the page is idle, and only when the site has its keys. */
function useVisitorCount() {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!hasKeys) return;
        let stop: (() => void) | undefined;
        let cancelled = false;

        const start = async () => {
            try {
                const { incrementVisitorCount, subscribeToVisitorCount } = await import('../services/visitorCounterService');
                await incrementVisitorCount();
                if (!cancelled) stop = subscribeToVisitorCount(setCount);
            } catch {
                // The counter is a nicety: if it cannot load, the footer simply leaves it out.
            }
        };
        const timer = window.setTimeout(start, 3000);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            stop?.();
        };
    }, []);

    return count;
}

/** Digits that roll to the number like a mechanical counter. */
function RollingNumber({ value }: { value: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const seen = useInView(ref, { once: true, amount: 0.6 });
    const digits = [...String(value).padStart(5, '0')];

    return (
        <span ref={ref} className="flex gap-1.5 sm:gap-2" aria-hidden>
            {digits.map((digit, place) => (
                <span key={digits.length - place} className="roll" style={{ '--n': seen ? digit : 0, '--i': digits.length - place } as CSSProperties}>
                    <span>{Array.from({ length: 10 }, (_, number) => <i key={number}>{number}</i>)}</span>
                </span>
            ))}
        </span>
    );
}

export default function VisitorCounter() {
    const visitors = useVisitorCount();
    if (!visitors && !isPreview) return null;
    const count = visitors || SAMPLE;

    return (
        <div>
            <div className="shell flex flex-col items-center text-center">
                <h2 className="text-card">Total visitors</h2>
                <div className="mt-5"><RollingNumber value={count} /></div>
                <p className="mt-5 text-muted">
                    {visitors ? `You are visitor ${count.toLocaleString('en')}. Thank you for stopping by.` : 'Sample number. The real one appears on the published site.'}
                </p>
            </div>
            <Crowd count={count} />
        </div>
    );
}
