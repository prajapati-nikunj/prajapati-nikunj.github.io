import { useState } from 'react';
import { principles } from '../data/portfolio';
import { prefersReducedMotion } from '../hooks/useCanvas';
import PrincipleArt from './PrincipleArt';
import PlayToggle from './ui/PlayToggle';
import Reveal from './ui/Reveal';
import './principles.css';

/** All the principles at a glance, each with its own moving picture. The first one holds up the others, so it is the largest. */
export default function Principles() {
    const [still] = useState(prefersReducedMotion);
    const [playing, setPlaying] = useState(!still);

    return (
        <div className="shell" data-paused={!playing}>
            <Reveal className="mb-10 grid items-end gap-x-16 gap-y-5 md:mb-14 lg:grid-cols-[1.25fr_1fr]">
                <h2 id="philosophy-title" className="max-w-[18ch] text-section">How I decide what a system should do.</h2>
                <div className="flex items-center justify-between gap-6">
                    <p className="max-w-[40ch] text-lead text-muted">The domains change, and the constraints change with them. These stay the same.</p>
                    {!still && <PlayToggle playing={playing} onToggle={() => setPlaying(!playing)} label="the principle animations" />}
                </div>
            </Reveal>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {principles.map(({ title, text }, i) => (
                    <li key={title} className={i ? '' : 'md:col-span-2 lg:row-span-2'}>
                        <Reveal delay={(i % 3) * 0.08} className="h-full">
                            <div className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-surface transition-colors duration-300 hover:border-accent">
                                <div className={`grow transition-transform duration-500 group-hover:scale-[1.04] ${i ? 'h-[170px]' : 'h-[220px] lg:h-[300px]'}`}><PrincipleArt title={title} /></div>
                                <div className={`px-6 pb-6 ${i ? '' : 'lg:px-9 lg:pb-9'}`}>
                                    <h3 className={i ? 'text-card' : 'text-[clamp(1.5rem,1.2rem+1.2vw,2.375rem)] leading-tight'}>{title}</h3>
                                    <p className={`mt-2 text-muted ${i ? 'text-base' : 'max-w-[52ch] text-lead'}`}>{text}</p>
                                </div>
                            </div>
                        </Reveal>
                    </li>
                ))}
            </ul>
        </div>
    );
}
