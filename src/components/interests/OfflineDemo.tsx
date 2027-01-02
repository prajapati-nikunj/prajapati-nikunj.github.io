import { useEffect, useState } from 'react';
import { FaCheck, FaClock, FaPlus, FaWifi } from 'react-icons/fa6';

const texts = ['Valve 4 inspected', 'Photo of the meter', 'Customer signature', 'Pressure reading, 2.1 bar', 'Part ordered', 'Job closed'];
const SHOWN = 4;

interface Note {
    id: number;
    text: string;
    sent: boolean;
}

const start: Note[] = [
    { id: 3, text: texts[3], sent: false },
    { id: 2, text: texts[2], sent: false },
    { id: 1, text: texts[1], sent: true },
    { id: 0, text: texts[0], sent: true },
];

/** Notes are saved first and sent later, so losing the signal changes nothing for the person writing. */
export default function OfflineDemo() {
    const [online, setOnline] = useState(false);
    const [notes, setNotes] = useState(start);
    const waiting = notes.filter((note) => !note.sent).length;

    useEffect(() => {
        if (!online || !waiting) return;
        // Oldest first, one at a time, so the order is kept.
        const timer = window.setTimeout(() => {
            setNotes((list) => {
                const next = Math.min(...list.filter((note) => !note.sent).map((note) => note.id));
                return list.map((note) => (note.id === next ? { ...note, sent: true } : note));
            });
        }, 520);
        return () => window.clearTimeout(timer);
    }, [online, waiting, notes]);

    const add = () => setNotes((list) => [{ id: list[0].id + 1, text: texts[(list[0].id + 1) % texts.length], sent: false }, ...list]);

    return (
        <div className="grid h-full content-between gap-6 p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    role="switch"
                    aria-checked={online}
                    onClick={() => setOnline(!online)}
                    className="group inline-flex min-h-11 items-center gap-3 font-medium"
                >
                    <span aria-hidden className="flex h-8 w-14 items-center rounded-full bg-line-strong p-1 transition-colors group-aria-checked:bg-primary">
                        <span className="grid size-6 place-items-center rounded-full bg-white text-xs text-black transition-transform duration-300 group-aria-checked:translate-x-6">
                            <FaWifi className={online ? '' : 'opacity-30'} />
                        </span>
                    </span>
                    Signal
                </button>
                <button type="button" onClick={add} className="inline-flex min-h-11 items-center gap-2.5 rounded-control bg-primary px-4 font-medium text-on-primary">
                    <FaPlus aria-hidden /> Save a note
                </button>
            </div>
            <ul className="grid min-h-[248px] content-start gap-2">
                {notes.slice(0, SHOWN).map((note) => (
                    <li key={note.id} className="rise flex min-h-14 items-center justify-between gap-4 rounded-control border border-line bg-bg px-4">
                        <span>{note.text}</span>
                        <span className={`inline-flex shrink-0 items-center gap-2 text-sm ${note.sent ? 'text-accent' : 'text-muted'}`}>
                            {note.sent ? <FaCheck aria-hidden /> : <FaClock aria-hidden />}
                            {note.sent ? 'Synced' : 'On this device'}
                        </span>
                    </li>
                ))}
            </ul>
            <p aria-live="polite" className="font-medium">
                {waiting
                    ? `${online ? 'Back online. Sending' : 'No signal.'} ${waiting} ${waiting === 1 ? 'note' : 'notes'}${online ? '…' : ' safe and waiting to sync.'}`
                    : `All ${notes.length} notes are synced.`}
            </p>
        </div>
    );
}
