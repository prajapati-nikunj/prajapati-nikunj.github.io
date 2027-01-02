import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import man from '../../assets/nxn/crew-man.webp';
import woman from '../../assets/nxn/crew-woman.webp';
import breathing from '../../assets/nxn/pose-breathing.webp';
import curls from '../../assets/nxn/pose-curls.webp';
import jog from '../../assets/nxn/pose-jog.webp';
import stretch from '../../assets/nxn/pose-stretch.webp';
import { prefersReducedMotion } from '../../hooks/useCanvas';
import './nxn.css';

const TOTAL = 11;
const step = (i: number) => ({ '--i': i }) as CSSProperties;

/** Counts up to a number, one beat at a time. */
function Count({ from = 1, to, beat, wait = 0 }: { from?: number; to: number; beat: number; wait?: number }) {
    const [value, setValue] = useState(() => (prefersReducedMotion() ? to : from));
    useEffect(() => {
        if (value >= to) return;
        const timer = window.setTimeout(() => setValue(value + 1), value === from ? wait + beat : beat);
        return () => window.clearTimeout(timer);
    }, [value, from, to, beat, wait]);
    return value;
}

function Ring({ size, children }: { size: string; children: ReactNode }) {
    return (
        <div style={{ position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center' }}>
            <svg className="gym-ring" viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, rotate: '-90deg' }}>
                <circle cx="50" cy="50" r="44" />
                <circle cx="50" cy="50" r="44" pathLength="100" />
            </svg>
            <div style={{ position: 'relative', textAlign: 'center', lineHeight: 1.1 }}>{children}</div>
        </div>
    );
}

function Screen({ children }: { children: ReactNode }) {
    return (
        <div className="gym">
            <div className="gym-status"><span>9:41</span><i /><b /></div>
            {children}
        </div>
    );
}

const plan = [
    { name: 'Side stretch', detail: '2 sets, 3 min', src: stretch },
    { name: 'Jog in place', detail: '3 sets, 3 min', src: jog },
    { name: 'Dumbbell curls', detail: '3 sets, 3 min', src: curls },
];

function Today() {
    return (
        <Screen>
            <div className="gym-row">
                <div className="gym-avatar" style={{ backgroundImage: `url(${man})` }} />
                <div><small>Saturday</small><br /><strong style={{ fontSize: '1.15em' }}>Hi Nikunj</strong></div>
            </div>
            <p className="gym-title" style={{ marginTop: '0.55em' }}>Let’s crush your recovery</p>
            <div className="gym-card" style={{ position: 'relative', height: '12.6em', margin: '2.6em 0 1.3em', padding: '1.5em 1.6em' }}>
                <Ring size="9.4em"><b style={{ fontSize: '2em' }}>3</b><br /><small>of {TOTAL} done</small></Ring>
                <img className="crew-idle" src={woman} alt="" loading="lazy" style={{ position: 'absolute', right: '0.7em', bottom: 0, height: '16.6em', '--pace': '2.2s', '--lean': '0.8deg' } as CSSProperties} />
            </div>
            <strong style={{ fontSize: '1.2em' }}>Today’s plan</strong>
            <div className="gym-plan">
                {plan.map(({ name, detail, src }, i) => (
                    <div key={name} className="gym-card" style={step(i)}>
                        <img src={src} alt="" loading="lazy" />
                        <span><strong>{name}</strong><small>{detail}</small></span>
                        <span>›</span>
                    </div>
                ))}
            </div>
            <div className="gym-button">Start workout</div>
        </Screen>
    );
}

interface Exercise {
    number: number;
    name: string;
    src: string;
    motion: string;
    sets: number;
    reps: number;
    unit?: string;
    hold: number;
    pause?: string;
    how: string;
    /** Milliseconds for one repetition, matched to the movement in nxn.css. */
    beat: number;
}

const exercises: Record<'stretch' | 'jog' | 'curls', Exercise> = {
    stretch: { number: 1, name: 'Side stretch', src: stretch, motion: 'gym-stretch', sets: 2, reps: 8, hold: 5, beat: 1800, how: 'Reach both arms over your head and lean gently to the side. Swap sides.' },
    jog: { number: 2, name: 'Jog in place', src: jog, motion: 'gym-jog', sets: 3, reps: 40, unit: 'Steps', hold: 30, pause: 'Rest', beat: 380, how: 'Stay light on your feet and keep your elbows close to your sides.' },
    curls: { number: 3, name: 'Dumbbell curls', src: curls, motion: 'gym-curls', sets: 3, reps: 10, hold: 2, beat: 1400, how: 'Keep your elbows still, lift one weight at a time and lower it slowly.' },
};

function Steps({ current }: { current: number }) {
    return (
        <div className="gym-steps">
            {Array.from({ length: TOTAL }, (_, i) => <i key={i} className={i + 1 < current ? 'done' : i + 1 === current ? 'now' : ''} />)}
        </div>
    );
}

function Stats({ sets, reps, hold, unit = 'Reps', pause = 'Hold' }: Pick<Exercise, 'sets' | 'reps' | 'hold' | 'unit' | 'pause'>) {
    return (
        <div className="gym-card gym-stats">
            <span><b>{sets}</b><small>Sets</small></span>
            <span><b>{reps}</b><small>{unit}</small></span>
            <span><b>{hold} s</b><small>{pause}</small></span>
        </div>
    );
}

function ExerciseScreen({ exercise }: { exercise: Exercise }) {
    const { number, name, src, motion, sets, reps, unit, hold, pause, how, beat } = exercise;
    return (
        <Screen>
            <Steps current={number} />
            <p className="gym-title">{name}</p>
            <small>{number} of {TOTAL}</small>
            <div className="gym-stage">
                <img className={motion} src={src} alt="" loading="lazy" />
                <div className="gym-card gym-reps"><span><b><Count to={reps} beat={beat} /></b><small>of {reps}</small></span></div>
            </div>
            <small>{how}</small>
            <Stats sets={sets} reps={reps} hold={hold} unit={unit} pause={pause} />
            <div className="gym-button">Mark as completed</div>
        </Screen>
    );
}

function Adjust() {
    const rows = [
        { label: 'Sets', value: 3 },
        { label: 'Reps', value: <Count from={10} to={12} beat={550} wait={550} />, press: true },
        { label: 'Hold, seconds', value: 2 },
    ];
    return (
        <Screen>
            <Steps current={3} />
            <p className="gym-title">Dumbbell curls</p>
            <small>3 of {TOTAL}</small>
            <div className="gym-stage" style={{ flex: 'none', height: '21em', opacity: 0.55 }}><img className="gym-curls" src={curls} alt="" /></div>
            <div className="gym-sheet">
                <strong style={{ fontSize: '1.5em' }}>Make it yours</strong>
                <div style={{ margin: '0.7em 0 1.3em' }}>
                    {rows.map(({ label, value, press }) => (
                        <div key={label} className="gym-step"><span>{label}</span><u>−</u><b>{value}</b><u className={press ? 'press' : ''}>+</u></div>
                    ))}
                </div>
                <div className="gym-button">Save</div>
            </div>
        </Screen>
    );
}

function Breathing() {
    return (
        <Screen>
            <Steps current={TOTAL} />
            <p className="gym-title">Calm breathing</p>
            <small>{TOTAL} of {TOTAL}</small>
            <div className="gym-stage gym-calm">
                {[2, 1, 0].map((i) => <div key={i} className="gym-halo" style={step(i)} />)}
                <img className="gym-breathing" src={breathing} alt="" />
            </div>
            <strong className="gym-word" style={{ fontSize: '1.7em', textAlign: 'center' }}><span>Breathe in</span><span>Breathe out</span></strong>
            <Stats sets={1} reps={10} hold={3} />
            <div className="gym-button">Mark as completed</div>
        </Screen>
    );
}

const week = [{ day: 'M', done: 45 }, { day: 'T', done: 70 }, { day: 'W', done: 30 }, { day: 'T', done: 82 }, { day: 'F', done: 60 }, { day: 'S', done: 100 }, { day: 'S', done: 8 }];

function Progress() {
    return (
        <Screen>
            <p className="gym-title">Your progress</p>
            <div className="gym-card" style={{ margin: '1.4em 0', padding: '1.4em 1.5em' }}>
                <strong style={{ fontSize: '1.15em' }}>This week</strong>
                <div className="gym-bars">
                    {week.map(({ day, done }, i) => (
                        <span key={i} className={done === 100 ? 'today' : ''} style={step(i)}><i style={{ height: `${done * 0.1}em` }} /><small>{day}</small></span>
                    ))}
                </div>
                <div className="gym-row" style={{ justifyContent: 'space-between' }}><small>Weekly goal</small><b>80%</b></div>
            </div>
            <strong style={{ fontSize: '1.2em', marginBottom: '0.8em' }}>Your therapist</strong>
            <div className="gym-bubble" style={{ '--wait': '0.9s' } as CSSProperties}>Strong week! How do your shoulders feel after the curls?</div>
            <div className="gym-bubble mine" style={{ '--wait': '1.9s' } as CSSProperties}>Much better today.</div>
            <div className="gym-card" style={{ marginTop: 'auto', padding: '1.1em 1.4em' }}><small>Type a message</small></div>
        </Screen>
    );
}

export interface AppScreen {
    label: string;
    description: string;
    view: ReactNode;
}

export const screens: AppScreen[] = [
    { label: 'Today', description: 'Today’s plan, with three of eleven exercises done', view: <Today /> },
    { label: 'Stretch', description: 'Side stretch, counting eight reps', view: <ExerciseScreen exercise={exercises.stretch} /> },
    { label: 'Jog', description: 'Jog in place, counting forty steps', view: <ExerciseScreen exercise={exercises.jog} /> },
    { label: 'Curls', description: 'Dumbbell curls, counting ten reps', view: <ExerciseScreen exercise={exercises.curls} /> },
    { label: 'Adjust', description: 'A sheet for changing sets, reps and hold time', view: <Adjust /> },
    { label: 'Breathing', description: 'Calm breathing, with rings that grow and shrink to follow', view: <Breathing /> },
    { label: 'Progress', description: 'A week of progress and a chat with the therapist', view: <Progress /> },
];
