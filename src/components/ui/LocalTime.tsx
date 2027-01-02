import { useEffect, useState } from 'react';

const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

const now = () => formatter.format(new Date());

/** The owner's current time in India, whatever the visitor's own time zone is. */
export default function LocalTime({ className }: { className?: string }) {
    const [time, setTime] = useState(now);

    useEffect(() => {
        // Checked every second so the minute turns over on time; React skips the render while the text is unchanged.
        const timer = window.setInterval(() => setTime(now()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <p className={className}>
            My time: <time dateTime={`${time}+05:30`} className="tabular-nums">{time}</time> IST
        </p>
    );
}
