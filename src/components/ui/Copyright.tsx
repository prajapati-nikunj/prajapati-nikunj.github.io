import { useEffect, useState } from 'react';
import { personalInfo } from '../../data/portfolio';

const OWNER = personalInfo.name.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

/** Copyright line whose year follows the visitor's own clock and time zone, even in a tab left open over New Year. */
export default function Copyright({ className }: { className?: string }) {
    const [year, setYear] = useState(() => new Date().getFullYear());

    useEffect(() => {
        const update = () => setYear(new Date().getFullYear());
        const timer = window.setInterval(update, 60_000);
        document.addEventListener('visibilitychange', update);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', update);
        };
    }, []);

    return (
        <p className={className}>
            © <time dateTime={String(year)}>{year}</time> {OWNER}. All rights reserved.
        </p>
    );
}
