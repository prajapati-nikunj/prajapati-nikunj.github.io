import { useEffect, useRef, useState } from 'react';
import type { IconType } from 'react-icons';
import { FaBookOpen, FaCertificate, FaFreeCodeCamp, FaGraduationCap, FaHackerrank, FaStar, FaTrophy } from 'react-icons/fa6';
import { SiAnthropic } from 'react-icons/si';
import { awards, certifications, education, journey } from '../data/portfolio';
import JourneyScene from './journey/JourneyScene';
import IconTile from './ui/IconTile';
import Reveal from './ui/Reveal';
import Section from './ui/Section';

/** Ten years of work as a story in four chapters. The picture stays and changes while the text goes by. */
function Journey() {
    const list = useRef<HTMLOListElement>(null);
    const [step, setStep] = useState(0);

    useEffect(() => {
        const wide = window.matchMedia('(min-width: 1024px)');
        let views: IntersectionObserver;
        const watch = () => {
            views?.disconnect();
            // A chapter begins when it crosses one line: the middle of the screen, or lower on phones, where the picture covers the top.
            const line = wide.matches ? 50 : 66;
            views = new IntersectionObserver(
                (entries) => entries.forEach(({ isIntersecting, target }) => isIntersecting && setStep(Number((target as HTMLElement).dataset.chapter))),
                { rootMargin: `-${line}% 0px -${99 - line}% 0px` },
            );
            list.current!.querySelectorAll('[data-chapter]').forEach((chapter) => views.observe(chapter));
        };
        watch();
        wide.addEventListener('change', watch);
        return () => {
            views.disconnect();
            wide.removeEventListener('change', watch);
        };
    }, []);

    return (
        <div className="lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div className="sticky top-[68px] z-1 -mx-(--edge) bg-bg px-(--edge) pt-3 max-lg:shadow-[0_18px_24px_-4px_var(--bg)] lg:top-[88px] lg:order-2 lg:mx-0 lg:flex lg:h-[calc(100svh-108px)] lg:flex-col lg:justify-center lg:px-0 lg:pt-0">
                <div className="relative h-[31svh] lg:h-[min(520px,64svh)]">
                    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--g1)_34%,transparent),transparent)]" />
                    <div className="relative size-full"><JourneyScene step={step} /></div>
                </div>
                <ol aria-hidden className="mt-3 flex gap-2 lg:mt-8">
                    {journey.map(({ from, to }, i) => (
                        <li key={from} className={`flex-1 pb-2 text-sm whitespace-nowrap tabular-nums transition-colors duration-500 lg:text-base ${i === step ? 'font-semibold text-ink' : 'text-muted'}`}>
                            <span className="mb-2 block h-1 overflow-hidden rounded-full bg-line">
                                <span className={`block h-full origin-left rounded-full bg-accent transition-transform duration-700 ${i <= step ? '' : 'scale-x-0'}`} />
                            </span>
                            {to === 'now' ? `${from} to now` : from}
                        </li>
                    ))}
                </ol>
            </div>
            <ol ref={list} className="lg:order-1">
                {journey.map(({ from, to, role, title, text, proof }, i) => (
                    <li
                        key={from}
                        data-chapter={i}
                        className={`flex min-h-[56svh] flex-col justify-center py-10 transition-opacity duration-500 lg:min-h-[64svh] ${i === step ? '' : 'lg:opacity-45'}`}
                    >
                        <p className="text-base text-muted"><span className="font-semibold text-accent tabular-nums">{from} to {to}</span>, {role}</p>
                        <h3 className="mt-3 max-w-[16ch] text-[clamp(1.875rem,1.3rem+2.2vw,3rem)] leading-[1.08] tracking-tight">{title}</h3>
                        {text.map((paragraph) => <p key={paragraph} className="mt-5 max-w-[46ch] text-lead text-muted">{paragraph}</p>)}
                        <p className="mt-6 max-w-[40ch] border-l-2 border-accent pl-5 text-card leading-snug font-medium">{proof}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
}

const issuers: Record<string, IconType> = { Anthropic: SiAnthropic, freeCodeCamp: FaFreeCodeCamp, HackerRank: FaHackerrank };

/** One award, degree or certificate. The bright ones stand out most. */
function Honour({ icon, name, detail, bright }: { icon: IconType; name: string; detail: string; bright?: boolean }) {
    return (
        <li className="group flex items-center gap-4">
            <IconTile icon={icon} bright={bright} className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-3" />
            <span>
                <span className="block leading-snug font-medium text-pretty">{name}</span>
                <span className="mt-0.5 block text-base text-muted">{detail}</span>
            </span>
        </li>
    );
}

export default function Experience() {
    return (
        <Section id="experience" title="Three teams, one direction." intro="How a first grocery app led to software that can see, listen and act. A story in four chapters.">
            <Journey />
            <Reveal className="mt-10 grid gap-x-16 gap-y-14 border-t border-line pt-14 lg:grid-cols-2">
                <div>
                    <h3 className="text-card">Awards</h3>
                    <ul className="mt-6 grid gap-6">
                        {awards.map(({ name, description }, i) => <Honour key={name} icon={i ? FaStar : FaTrophy} name={name} detail={description} bright />)}
                    </ul>
                </div>
                <div>
                    <h3 className="text-card">Education</h3>
                    <ul className="mt-6 grid gap-6">
                        {education.map(({ degree, institution, duration }, i) => (
                            <Honour key={degree} icon={i ? FaBookOpen : FaGraduationCap} name={degree} detail={`${institution}, ${duration.replace(' - ', ' to ')}`} bright />
                        ))}
                    </ul>
                </div>
                <div className="lg:col-span-2">
                    <h3 className="text-card">Certifications</h3>
                    <ul className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                        {certifications.slice(0, 6).map(({ name, issuer, issueDate }) => (
                            <Honour key={name} icon={issuers[issuer] ?? FaCertificate} name={name} detail={[issuer, issueDate].filter(Boolean).join(', ')} />
                        ))}
                    </ul>
                </div>
            </Reveal>
        </Section>
    );
}
