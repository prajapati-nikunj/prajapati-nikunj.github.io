import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView } from 'framer-motion';
import * as m from 'framer-motion/m';
import type { IconType } from 'react-icons';
import { FaArrowDown, FaCheck, FaCode, FaDatabase, FaWandMagicSparkles, FaXmark } from 'react-icons/fa6';
import { agentSteps } from '../data/portfolio';
import { prefersReducedMotion } from '../hooks/useCanvas';
import Reveal from './ui/Reveal';

interface Request {
    text: string;
    /** What the model proposes to run. */
    tool: string;
    input: string;
    /** What the code looks at. The first rule is the schema, the others are policy. Only the last one shown can fail. */
    rules: string[];
    /** The step where it ends, and the rule that ended it. */
    stopsAt: number;
    broken?: number;
    outcome: string;
}

const LAST = agentSteps.length - 1;
const requests: Request[] = [
    {
        text: 'Book Friday off for me', tool: 'book_leave', input: 'day: Friday',
        rules: ['The request is complete', 'There are days left to take', 'They may book their own leave'], stopsAt: LAST,
        outcome: 'Done. Friday is booked, and the request is logged.',
    },
    {
        text: 'Approve my own expenses', tool: 'approve_expense', input: 'claim: mine',
        rules: ['The request is complete', 'The claim is still open', 'Somebody else approves it'], stopsAt: 3, broken: 2,
        outcome: 'Refused by policy. Nobody approves their own expenses, whether a person or an agent asks.',
    },
    {
        text: 'Book 31 February off', tool: 'book_leave', input: 'day: 31 February',
        rules: ['The date exists', 'There are days left to take', 'They may book their own leave'], stopsAt: 2, broken: 0,
        outcome: 'Stopped before policy was even asked. There is no 31 February.',
    },
];
const tools = ['book_leave', 'approve_expense', 'find_document'];
/** Milliseconds each step stays before the next one. */
const pace = [1000, 1400, 1400, 1900, 1300];

/** One of the three places a request passes through. */
function Zone({ icon: Icon, title, role, active, children }: { icon: IconType; title: string; role: string; active: boolean; children: ReactNode }) {
    return (
        <div className={`flex flex-col rounded-[28px] border bg-surface p-4 transition-[border-color,box-shadow] duration-500 sm:p-7 ${active ? 'border-accent shadow-[0_24px_60px_-30px_var(--g2)]' : 'border-line'}`}>
            <div className="mb-3 flex items-center gap-3 sm:mb-5">
                <span className={`grid size-11 shrink-0 place-items-center rounded-[14px] text-lg transition-colors duration-500 ${active ? 'bg-primary text-on-primary' : 'bg-raised text-accent'}`} aria-hidden><Icon /></span>
                <h4 className="leading-tight"><span className="block font-display text-lg font-semibold">{title}</span><span className="block text-base font-normal text-muted">{role}</span></h4>
            </div>
            {children}
        </div>
    );
}

/** A proposal that travels from the model, through ordinary code, into the real system. Or does not. */
export default function AgentDemo() {
    const stage = useRef<HTMLDivElement>(null);
    const seen = useInView(stage, { once: true, amount: 0.45 });
    const [still] = useState(prefersReducedMotion);
    const [chosen, setChosen] = useState(0);
    const [step, setStep] = useState(still ? LAST : 0);
    const [running, setRunning] = useState(!still);
    const { text, tool, input, rules, stopsAt, broken, outcome } = requests[chosen];
    const finished = step >= stopsAt;
    const refused = finished && broken !== undefined;
    const done = step >= 4;

    useEffect(() => {
        if (!seen || !running || finished) return;
        const timer = window.setTimeout(() => setStep(step + 1), pace[step]);
        return () => window.clearTimeout(timer);
    }, [seen, running, finished, step]);

    const send = (index: number) => {
        setChosen(index);
        setStep(still ? requests[index].stopsAt : 0);
        setRunning(!still);
    };
    const ruleState = (i: number) => {
        if (broken !== undefined && i > broken) return 'waiting';
        if (step < (i ? 3 : 2)) return 'waiting';
        return i === broken ? 'broken' : 'passed';
    };

    /** The same card in every zone. Motion moves it from one to the next. */
    const call = (
        <m.div layoutId="agent-call" transition={{ type: 'spring', stiffness: 130, damping: 19 }} className={`relative z-10 rounded-2xl border-2 bg-bg px-4 py-3 font-mono text-[15px] leading-snug ${refused ? 'border-[#f0593e]' : 'border-accent'}`}>
            <span className="block font-semibold text-ink">{tool}</span>
            <span className="block text-muted">{input}</span>
            {refused && <span style={{ animationDelay: `${broken * 350 + 250}ms` }} className="rise absolute -top-3.5 right-3 rounded-full bg-[#b83d17] px-3 py-1 font-sans text-sm font-semibold text-white">Stopped</span>}
        </m.div>
    );
    const slot = (here: boolean) => <div className="mt-auto min-h-[74px] rounded-2xl border border-dashed border-line-strong">{here && call}</div>;
    const arrow = <span className="grid place-items-center text-muted" aria-hidden><FaArrowDown className="lg:-rotate-90" /></span>;

    return (
        <div className="shell">
            <Reveal className="mb-9 grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.25fr_1fr]">
                <h3 className="max-w-[17ch] text-section leading-[1.06]">The model proposes. <span className="text-gradient">Code decides.</span></h3>
                <p className="max-w-[44ch] text-lead text-muted">This is how I put AI agents into an app. Send a request and watch how far it gets.</p>
            </Reveal>
            <div role="group" aria-label="Example requests" className="mb-6 flex flex-wrap gap-2.5">
                {requests.map((request, i) => (
                    <button key={request.text} type="button" aria-pressed={i === chosen} onClick={() => send(i)} className="min-h-12 rounded-full border border-line-strong px-5 text-left text-base transition-colors hover:border-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary">
                        {request.text}
                    </button>
                ))}
            </div>
            <div ref={stage} className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
                <Zone icon={FaWandMagicSparkles} title="The model" role="Proposes" active={step < 2}>
                    <p key={text} className="rise mb-3 w-fit max-w-full sm:mb-0 rounded-2xl rounded-bl-md bg-raised px-4 py-2.5 text-base">{text}</p>
                    <ul className="my-5 flex flex-wrap gap-2 max-sm:hidden" aria-label="Tools it may pick from">
                        {tools.map((name) => (
                            <li key={name} className={`rounded-lg border px-2.5 py-1 font-mono text-sm transition-colors duration-500 ${step > 0 && name === tool ? 'border-accent text-accent' : 'border-line text-muted'}`}>{name}</li>
                        ))}
                    </ul>
                    {slot(step === 1)}
                </Zone>
                {arrow}
                <Zone icon={FaCode} title="Ordinary code" role="Decides" active={step === 2 || step === 3}>
                    <ul className="mb-3 grid gap-1.5 sm:mb-5 sm:gap-2.5">
                        {rules.map((rule, i) => {
                            const state = ruleState(i);
                            return (
                                <li key={rule} className={`flex items-center gap-3 text-base transition-colors duration-300 ${state === 'waiting' ? 'text-muted' : 'text-ink'}`} style={{ transitionDelay: still ? undefined : `${i * 350}ms` }}>
                                    <span className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs transition-colors duration-300 ${state === 'passed' ? 'border-primary bg-primary text-on-primary' : state === 'broken' ? 'border-[#b83d17] bg-[#b83d17] text-white' : 'border-line-strong'}`} style={{ transitionDelay: 'inherit' }}>
                                        {state === 'passed' && <FaCheck aria-label="Passed" className="rise" style={{ animationDelay: `${i * 350}ms` }} />}
                                        {state === 'broken' && <FaXmark aria-label="Failed" className="rise" style={{ animationDelay: `${i * 350}ms` }} />}
                                    </span>
                                    {rule}
                                </li>
                            );
                        })}
                    </ul>
                    {slot(step === 2 || step === 3)}
                </Zone>
                {arrow}
                <Zone icon={FaDatabase} title="The real system" role="Changes only after a yes" active={done}>
                    <div className="grid grid-cols-5 gap-1.5 text-center text-sm max-sm:hidden" aria-hidden>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
                            <span key={day} className={`rounded-xl py-3 transition-colors duration-500 ${done && i === 4 ? 'bg-primary font-semibold text-on-primary' : 'bg-raised text-muted'}`}>{day}</span>
                        ))}
                    </div>
                    <p className="mb-3 text-base text-muted sm:my-5">{step === LAST ? 'Logged: who asked, what ran and why it was allowed.' : done ? 'Friday is marked as leave.' : 'Nothing has changed.'}</p>
                    {slot(done)}
                </Zone>
            </div>
            {/* The steps, which can also be walked through one by one. */}
            <ol className="mt-8 grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-6">
                {agentSteps.map(({ title }, i) => (
                    <li key={title}>
                        <button
                            type="button"
                            disabled={i > stopsAt}
                            aria-current={i === step ? 'step' : undefined}
                            onClick={() => {
                                setRunning(false);
                                setStep(i);
                            }}
                            className="group w-full pt-1 pb-2 text-left text-base text-muted transition-colors enabled:hover:text-ink disabled:opacity-60 aria-[current=step]:font-semibold aria-[current=step]:text-ink"
                        >
                            <span className="mb-2 block h-1 overflow-hidden rounded bg-line-strong" aria-hidden><span className={`block size-full origin-left transition-transform duration-500 ${i <= step ? '' : 'scale-x-0'} ${refused && i === stopsAt ? 'bg-[#f0593e]' : 'bg-accent'}`} /></span>
                            {title}
                        </button>
                    </li>
                ))}
            </ol>
            <div className="mt-3 min-h-[7.5rem] sm:min-h-[5rem]">
                <p className="text-lead text-muted">{agentSteps[step].text}</p>
                <p aria-live="polite" className="mt-1 text-lead font-medium">{finished && outcome}</p>
            </div>
        </div>
    );
}
