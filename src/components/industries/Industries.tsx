import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6';
import { industries } from '../../data/portfolio';
import { useAutoplay } from '../../hooks/useAutoplay';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import DotCloud, { type Pointer } from '../dots/DotCloud';
import { shapeOf, type Shape } from '../dots/shape';
import Stories from '../projects/Stories';
import Button from '../ui/Button';
import PlayToggle from '../ui/PlayToggle';
import Reveal from '../ui/Reveal';
import { SceneCard, scenes } from './Scenes';

/** Each industry as its own icon, built from dots. Its little app and the stories behind it are one step away. */
export default function Industries() {
    const { ref, index, select, playing, frozen, toggle } = useAutoplay<HTMLDivElement>({ length: industries.length, interval: 4200 });
    const { x, y, handlers } = usePointerTilt();
    const rotateY = useTransform(x, (value) => value * 13 - 5);
    const rotateX = useTransform(y, (value) => value * -9);
    const rail = useRef<HTMLUListElement>(null);
    const pointer = useRef<Pointer>(null);
    const made = useRef(new Map<number, Shape>());
    const [shape, setShape] = useState<Shape | null>(null);
    const [asApp, setAsApp] = useState(false);
    /** Set by choosing an icon, never by the tour, so the list of stories does not jump by itself. */
    const [chosen, setChosen] = useState(false);
    const { name, need } = industries[index];

    useEffect(() => {
        const list = rail.current!;
        const button = list.querySelectorAll('button')[index];
        // The dots take their places from the very icon in the row.
        if (!made.current.has(index)) made.current.set(index, shapeOf(name, button.querySelector('svg')!));
        setShape(made.current.get(index)!);
        // On phones the row is swiped, and it follows the tour.
        if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
    }, [index, name]);

    const follow = (event: PointerEvent<HTMLDivElement>) => {
        handlers.onPointerMove(event);
        if (event.pointerType === 'touch') return;
        const box = event.currentTarget.getBoundingClientRect();
        pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const leave = () => {
        handlers.onPointerLeave();
        pointer.current = null;
    };

    return (
        <div className="relative isolate mt-[calc(var(--space-section)*0.6)]">
            <div className="backdrop backdrop-band right-[calc(50%-50vw)]! bottom-auto! left-[calc(50%-50vw)]! h-[1000px]!" aria-hidden />
            <div ref={ref} data-paused={frozen} className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-6 pt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto]">
                <Reveal className="lg:col-start-2 lg:self-end"><h3 className="max-w-[12ch] text-section leading-[1.06]">Work across {industries.length} industries</h3></Reveal>
                <div onPointerMove={follow} onPointerLeave={leave} className="h-[min(88vw,460px)] max-lg:min-h-[330px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[540px]">
                    {asApp ? (
                        <div className="sc-stage h-full" role="img" aria-label={`Example app for ${name.toLowerCase()}: ${scenes[name].label}`}>
                            <div key={name} className="rise"><m.div style={{ rotateX, rotateY }}><SceneCard name={name} /></m.div></div>
                        </div>
                    ) : (
                        shape && <DotCloud shape={shape} pointer={pointer} frozen={frozen} className="block size-full mask-[linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]" />
                    )}
                </div>
                <Reveal className="lg:col-start-2 lg:self-start">
                    <div aria-live={playing ? 'off' : 'polite'} className="min-h-[9.5rem] sm:min-h-[8rem]">
                        <p key={name} className="rise">
                            <span className="block font-display text-card font-semibold text-accent">{name}</span>
                            <span className="mt-2 block max-w-[34ch] text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] leading-snug">{need}</span>
                        </p>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                        <Button
                            variant={asApp ? 'secondary' : 'primary'}
                            onClick={() => {
                                select(index);
                                setAsApp(!asApp);
                                leave();
                            }}
                        >
                            {asApp ? <><FaArrowLeft aria-hidden /> Back</> : <>See it as an app <FaArrowRight aria-hidden /></>}
                        </Button>
                        <PlayToggle playing={playing} onToggle={toggle} label="the tour of industries" />
                    </div>
                </Reveal>
            </div>
            <ul ref={rail} className="relative -mx-(--edge) mt-10 flex snap-x overflow-x-auto px-(--edge) pt-2 pb-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:justify-center lg:gap-y-6 lg:overflow-visible lg:px-0">
                {industries.map((industry, i) => {
                    const { icon: Icon } = scenes[industry.name];
                    return (
                        <li key={industry.name} className="w-[104px] shrink-0 snap-center lg:w-1/9">
                            <button
                                type="button"
                                aria-pressed={i === index}
                                onClick={() => {
                                    select(i);
                                    setChosen(true);
                                }}
                                className="group flex w-full flex-col items-center gap-2.5 px-1 text-center text-sm leading-tight text-muted transition-colors duration-300 hover:text-ink aria-pressed:text-ink"
                            >
                                <span className="grid size-16 place-items-center rounded-[18px] border border-line bg-surface text-[26px] text-accent transition-[translate,scale,background-color,color,box-shadow] duration-300 group-hover:-translate-y-1 group-aria-pressed:scale-110 group-aria-pressed:border-primary group-aria-pressed:bg-primary group-aria-pressed:text-on-primary group-aria-pressed:shadow-[0_14px_34px_-10px_var(--g2)]">
                                    <Icon aria-hidden />
                                </span>
                                {industry.name}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <div className="mt-16"><Stories industry={chosen ? industries[index] : null} onShowAll={() => setChosen(false)} /></div>
        </div>
    );
}
