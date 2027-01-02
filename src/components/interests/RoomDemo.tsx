import { useEffect, useState } from 'react';

interface Room {
    light: number;
    music: boolean;
    door: boolean;
}

interface Request {
    text: string;
    call: string;
    change: Partial<Room>;
    done: string;
    /** Shown instead of running at once, for anything that is hard to take back. */
    ask?: string;
}

const requests: Request[] = [
    { text: 'It’s too bright in here', call: 'lights.dim(to: 25)', change: { light: 0.25 }, done: 'Lights down to 25%.' },
    { text: 'Play something calm', call: 'music.play(mood: "calm")', change: { music: true }, done: 'Playing something calm.' },
    { text: 'Let the courier in', call: 'door.unlock()', change: { door: true }, done: 'The door is open.', ask: 'This opens your front door. Go ahead?' },
];
const atRest: Room = { light: 1, music: false, door: false };

type Phase = 'idle' | 'thinking' | 'asking' | 'done' | 'refused';

/** A sentence becomes one named action. The harmless ones run, and the risky one asks first. */
export default function RoomDemo() {
    const [room, setRoom] = useState(atRest);
    const [chosen, setChosen] = useState<Request | null>(null);
    const [phase, setPhase] = useState<Phase>('idle');

    useEffect(() => {
        if (phase !== 'thinking' || !chosen) return;
        const timer = window.setTimeout(() => {
            if (chosen.ask) return setPhase('asking');
            setRoom((now) => ({ ...now, ...chosen.change }));
            setPhase('done');
        }, 750);
        return () => window.clearTimeout(timer);
    }, [phase, chosen]);

    const allow = () => {
        setRoom((now) => ({ ...now, ...chosen!.change }));
        setPhase('done');
    };
    const messages: Record<Phase, string> = {
        idle: 'Ask for something.',
        thinking: 'Choosing an action…',
        asking: chosen?.ask ?? '',
        done: chosen?.done ?? '',
        refused: 'Left it locked.',
    };
    const ease = 'transition-all duration-700 ease-out';

    return (
        <div className="grid h-full content-between gap-5 p-5 sm:p-8">
            <svg viewBox="0 0 600 270" className="block w-full rounded-control" aria-hidden>
                <rect width="600" height="270" fill="color-mix(in srgb, var(--g1) 24%, #090b14)" />
                <rect y="222" width="600" height="48" fill="color-mix(in srgb, var(--g1) 14%, #05060c)" />
                <g className={ease} style={{ opacity: room.light }}>
                    <rect width="600" height="222" fill="var(--g2)" opacity="0.38" />
                    <rect y="222" width="600" height="48" fill="var(--g2)" opacity="0.22" />
                    <path d="M118 74 38 222h210L168 74Z" fill="#fff" opacity="0.3" />
                </g>
                {/* Lamp */}
                <path d="M143 78v144M116 222h54" stroke="#05060c" strokeWidth="6" strokeLinecap="round" />
                <path d="M118 40h50l18 42h-86Z" fill="color-mix(in srgb, var(--g3) 70%, #fff)" />
                {/* Speaker, on a low table */}
                <path d="M262 178h120M276 178v44M368 178v44" stroke="#05060c" strokeWidth="7" strokeLinecap="round" />
                <rect x="294" y="106" width="56" height="70" rx="12" fill="#05060c" />
                <circle cx="322" cy="148" r="16" fill="var(--g2)" />
                <circle cx="322" cy="122" r="6" fill="var(--g2)" />
                <g className={ease} style={{ opacity: room.music ? 1 : 0 }} stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">
                    <path d="M366 124q12 17 0 34M382 112q22 29 0 58" />
                    <path d="M278 124q-12 17 0 34M262 112q-22 29 0 58" />
                </g>
                {/* Door, with daylight behind it */}
                <rect x="446" y="48" width="104" height="174" fill="#05060c" />
                <rect x="454" y="56" width="88" height="166" fill="color-mix(in srgb, var(--g3) 30%, #fff)" />
                <path d="M454 190q44-22 88 0v32h-88Z" fill="color-mix(in srgb, var(--g3) 75%, #fff)" />
                <g className={ease} style={{ transformOrigin: '454px 0', transform: room.door ? 'scaleX(0.16)' : 'none' }}>
                    <rect x="454" y="56" width="88" height="166" fill="var(--g1)" />
                    <rect x="468" y="72" width="60" height="56" rx="4" fill="#000" opacity="0.2" />
                    <rect x="468" y="144" width="60" height="62" rx="4" fill="#000" opacity="0.2" />
                    <circle cx="533" cy="138" r="5" fill="#fff" />
                </g>
            </svg>
            <div role="group" aria-label="Example requests" className="flex flex-wrap gap-2">
                {requests.map((request) => (
                    <button
                        key={request.text}
                        type="button"
                        aria-pressed={request === chosen}
                        onClick={() => {
                            setChosen(request);
                            setPhase('thinking');
                        }}
                        className="min-h-11 rounded-control border border-line-strong px-4 text-left text-base transition-colors hover:border-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
                    >
                        {request.text}
                    </button>
                ))}
            </div>
            <div className="min-h-[104px]">
                <p aria-hidden className="h-7 font-mono text-base text-muted">{chosen && phase !== 'thinking' ? chosen.call : ''}</p>
                <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2">
                    <p aria-live="polite" className="font-medium">{messages[phase]}</p>
                    {phase === 'asking' && (
                        <span className="flex gap-2">
                            <button type="button" onClick={allow} className="min-h-11 rounded-control bg-primary px-4 font-medium text-on-primary">Open it</button>
                            <button type="button" onClick={() => setPhase('refused')} className="min-h-11 rounded-control border border-line-strong px-4 font-medium">Keep it locked</button>
                        </span>
                    )}
                    {phase !== 'asking' && room !== atRest && (
                        <button
                            type="button"
                            onClick={() => {
                                setRoom(atRest);
                                setChosen(null);
                                setPhase('idle');
                            }}
                            className="min-h-11 text-base text-muted underline underline-offset-4"
                        >
                            Put the room back
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
