import type { ReactNode } from 'react';
import Reveal from './Reveal';

interface SectionProps {
    id: string;
    title: ReactNode;
    intro?: string;
    children: ReactNode;
}

export default function Section({ id, title, intro, children }: SectionProps) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="py-[calc(var(--space-section)/2)]">
            <div className="shell">
                <Reveal className="mb-10 grid items-end gap-x-16 gap-y-5 md:mb-14 lg:grid-cols-[1.25fr_1fr]">
                    <h2 id={`${id}-title`} className="max-w-[18ch] text-section">{title}</h2>
                    {intro && <p className="max-w-[58ch] text-lead text-muted">{intro}</p>}
                </Reveal>
                {children}
            </div>
        </section>
    );
}
