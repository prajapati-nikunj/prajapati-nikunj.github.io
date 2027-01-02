import { useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { FaArrowRight } from 'react-icons/fa6';
import course from '../../assets/lumen/course.webp';
import home from '../../assets/lumen/home.webp';
import lesson from '../../assets/lumen/lesson.webp';
import timetable from '../../assets/lumen/timetable.webp';
import tutor from '../../assets/lumen/tutor.webp';
import { useAutoplay } from '../../hooks/useAutoplay';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import Button from '../ui/Button';
import PhoneFrame from '../ui/PhoneFrame';
import PlayToggle from '../ui/PlayToggle';
import Tag from '../ui/Tag';

const screens = [
    { label: 'Home', src: home },
    { label: 'Course', src: course },
    { label: 'Lesson', src: lesson },
    { label: 'AI tutor', src: tutor },
    { label: 'Timetable', src: timetable },
];

/** Steps from the front phone, the short way round: -2 to 2. */
const stepsAway = (index: number, front: number) => {
    const away = (index - front + screens.length) % screens.length;
    return away > screens.length / 2 ? away - screens.length : away;
};

export default function Lumen() {
    const { ref, index, select, playing, toggle } = useAutoplay<HTMLElement>({ length: screens.length, interval: 3800, start: 2 });
    const { x, y, handlers } = usePointerTilt();
    const rotateY = useTransform(x, (value) => value * 9);
    const rotateX = useTransform(y, (value) => value * -6);

    return (
        <article
            ref={ref}
            {...handlers}
            className="gradient-border grid grid-cols-[minmax(0,1fr)] items-center gap-10 overflow-hidden rounded-[28px] bg-surface px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:px-14 lg:py-12"
        >
            <div>
                <h3 className="text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none tracking-tight">Lumen</h3>
                <p className="mt-5 max-w-[42ch] text-lead text-muted">Adaptive e-learning in SwiftUI, with an AI tutor, live mentors and courses that adjust to the learner.</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                    {['SwiftUI', 'iOS 26', 'Clean Architecture', 'AI tutor'].map((tag) => <Tag key={tag}>{tag}</Tag>)}
                </ul>
                <Button href="/lumen.html" className="mt-8">
                    Read the case study <FaArrowRight aria-hidden />
                </Button>
            </div>
            <div className="min-w-0">
                <div className="perspective-[1200px]">
                    <m.div style={{ rotateX, rotateY }} className="pointer-events-none grid place-items-center transform-3d">
                        {screens.map(({ label, src }, i) => {
                            const away = stepsAway(i, index);
                            const side = Math.abs(away);
                            // Tilted phones reach behind their parent in 3D, so only the phones take clicks.
                            return (
                                <m.div
                                    key={label}
                                    className={`col-start-1 row-start-1 ${side > 1 ? '' : 'pointer-events-auto cursor-pointer'}`}
                                    style={{ zIndex: 5 - side }}
                                    initial={false}
                                    animate={{ x: `${away * 101}%`, scale: 1 - side * 0.13, rotateY: away * -20, opacity: side > 1 ? 0 : 1 }}
                                    transition={{ type: 'spring', stiffness: 150, damping: 22 }}
                                    onClick={() => select(i)}
                                >
                                    <PhoneFrame className="w-[clamp(92px,29vw,112px)] md:w-[clamp(112px,16vw,208px)]">
                                        <img src={src} alt={side === 0 ? `Lumen: ${label}` : ''} loading="lazy" className="size-full object-cover" />
                                    </PhoneFrame>
                                </m.div>
                            );
                        })}
                    </m.div>
                </div>
                <div role="group" aria-label="Lumen screens" className="mt-6 flex items-center justify-center">
                    {screens.map(({ label }, i) => (
                        <button key={label} type="button" aria-label={label} aria-pressed={i === index} onClick={() => select(i)} className="group grid h-11 w-8 place-items-center">
                            <span className="h-2 w-2 rounded-full bg-muted/60 transition-all duration-300 group-aria-pressed:w-6 group-aria-pressed:bg-accent" />
                        </button>
                    ))}
                    <PlayToggle playing={playing} onToggle={toggle} label="the Lumen screens" className="ml-3" />
                </div>
            </div>
        </article>
    );
}
