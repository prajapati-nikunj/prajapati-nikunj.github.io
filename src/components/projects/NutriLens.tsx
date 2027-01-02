import { AnimatePresence, useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { FaGithub } from 'react-icons/fa6';
import icon from '../../assets/nutrilens/icon.webp';
import resultCard from '../../assets/nutrilens/result-card.webp';
import result from '../../assets/nutrilens/result.webp';
import scan from '../../assets/nutrilens/scan.webp';
import streakCard from '../../assets/nutrilens/streak-card.webp';
import streak from '../../assets/nutrilens/streak.webp';
import weekCard from '../../assets/nutrilens/week-card.webp';
import week from '../../assets/nutrilens/week.webp';
import welcome from '../../assets/nutrilens/welcome.webp';
import type { Project } from '../../data/portfolio';
import { useAutoplay } from '../../hooks/useAutoplay';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import PhoneFrame from '../ui/PhoneFrame';
import PlayToggle from '../ui/PlayToggle';

interface Callout {
    src: string;
    /** Where the card sits on the 1170 by 2532 screenshot: left, top, width. */
    at: [number, number, number];
    ratio: number;
    /** Where it floats to, as a share of its own size. */
    to: { x: string; y: string; scale: number };
}

interface Step {
    label: string;
    description: string;
    src: string;
    callout?: Callout;
}

const steps: Step[] = [
    { label: 'Welcome', description: 'The welcome screen: scan, know, glow', src: welcome },
    { label: 'Scan', description: 'The camera screen, ready to scan a plate of food', src: scan },
    { label: 'Result', description: 'Grilled salmon with asparagus: 450 kilocalories, 42 g protein, 12 g carbs, 22 g fats', src: result, callout: { src: resultCard, at: [55, 433, 1067], ratio: 900 / 622, to: { x: '-15%', y: '16%', scale: 1.2 } } },
    { label: 'Week', description: 'A week of calories against a target of 2,000', src: week, callout: { src: weekCard, at: [72, 354, 1028], ratio: 900 / 911, to: { x: '14%', y: '9%', scale: 1.12 } } },
    { label: 'Streak', description: 'A three-day streak and the achievements it unlocks', src: streak, callout: { src: streakCard, at: [70, 250, 1030], ratio: 900 / 341, to: { x: '-14%', y: '24%', scale: 1.24 } } },
];

/** Screenshot pixels to a share of the phone, whose bezel takes 2.6% at the sides and 1.23% at the top. */
const place = ([left, top, width]: Callout['at']) => ({
    left: `${2.6 + (left / 1170) * 94.8}%`,
    top: `${1.23 + (top / 2532) * 97.54}%`,
    width: `${(width / 1170) * 94.8}%`,
});

/** One meal from camera to weekly chart. The part that matters lifts out of the phone. */
export default function NutriLens({ project }: { project: Project }) {
    const { ref, index, select, playing, toggle } = useAutoplay<HTMLElement>({ length: steps.length, interval: 3800 });
    const { x, y, handlers } = usePointerTilt();
    const rotateY = useTransform(x, (value) => value * 14 + 6);
    const rotateX = useTransform(y, (value) => value * -8);
    const cardX = useTransform(x, (value) => value * 14);
    const cardY = useTransform(y, (value) => value * 10);
    const { label, description, src, callout } = steps[index];

    return (
        <article
            ref={ref}
            {...handlers}
            className="relative isolate grid grid-cols-[minmax(0,1fr)] items-center gap-10 overflow-hidden rounded-[28px] bg-[radial-gradient(60%_90%_at_82%_30%,#f4f8ee,transparent),linear-gradient(150deg,#cfe0d6,#b4cdc4)] px-6 py-9 text-[#10281c] sm:px-10 lg:grid-cols-2 lg:px-14 lg:py-12"
        >
            <div>
                <img src={icon} alt="" width={64} height={64} loading="lazy" className="size-16 rounded-full shadow-[0_10px_24px_-10px_#10281c]" />
                <h3 className="mt-6 text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none tracking-tight">{project.name}</h3>
                <p className="mt-5 max-w-[42ch] text-lead text-[#25402f]">{project.text}</p>
                <p className="mt-3 text-[#25402f]">{project.tags.join(', ')}</p>
                <div role="group" aria-label="NutriLens screens" className="mt-7 flex flex-wrap gap-2">
                    {steps.map((step, i) => (
                        <button
                            key={step.label}
                            type="button"
                            aria-pressed={i === index}
                            onClick={() => select(i)}
                            className="min-h-11 rounded-control border border-[#10281c]/40 px-3.5 text-base transition-colors hover:border-[#10281c] aria-pressed:border-[#10281c] aria-pressed:bg-[#10281c] aria-pressed:text-white"
                        >
                            {step.label}
                        </button>
                    ))}
                    <PlayToggle playing={playing} onToggle={toggle} label="the NutriLens demo" />
                </div>
                {project.github && (
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-[#10281c]/40 underline-offset-4 hover:decoration-current">
                        <FaGithub aria-hidden /> See it on GitHub
                    </a>
                )}
            </div>
            <div className="justify-self-center perspective-[1100px]">
                <m.div role="img" aria-label={`NutriLens. ${description}`} className="relative" style={{ rotateX, rotateY }}>
                    <PhoneFrame className="w-[min(272px,64vw)]">
                        <AnimatePresence initial={false}>
                            <m.img key={label} src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} />
                        </AnimatePresence>
                        {callout && (
                            // Empties the spot the card has left.
                            <m.span
                                key={`${label}-gap`}
                                className="absolute bg-[#f5f8f4]"
                                style={{ left: 0, right: 0, top: `${(callout.at[1] / 2532) * 100 - 0.6}%`, height: `${((callout.at[2] / callout.ratio) / 2532) * 100 + 1.4}%` }}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5, duration: 0.15 }}
                            />
                        )}
                        {label === 'Scan' && <span className="scan-line" />}
                    </PhoneFrame>
                    <AnimatePresence>
                        {callout && (
                            <m.div key={label} className="absolute" style={{ ...place(callout.at), x: cardX, y: cardY }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                                <m.img
                                    src={callout.src}
                                    alt=""
                                    className="w-full max-w-none rounded-[18px]"
                                    style={{ aspectRatio: callout.ratio }}
                                    initial={{ x: 0, y: 0, scale: 1, opacity: 0, boxShadow: '0 0 0 0 rgb(16 40 28 / 0)' }}
                                    animate={{ ...callout.to, opacity: 1, boxShadow: '0 28px 50px -18px rgb(16 40 28 / 0.55)' }}
                                    transition={{ type: 'spring', stiffness: 130, damping: 17, delay: 0.5, opacity: { delay: 0.35, duration: 0.2 } }}
                                />
                            </m.div>
                        )}
                    </AnimatePresence>
                </m.div>
            </div>
        </article>
    );
}
