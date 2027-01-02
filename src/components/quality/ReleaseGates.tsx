import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { IconType } from 'react-icons';
import {
    FaArrowLeft, FaArrowRight, FaBoxesStacked, FaBug, FaBullseye, FaChartLine, FaCheck, FaCloud, FaCubes, FaDatabase, FaDroplet, FaEarthAsia, FaExpand, FaFlask, FaGaugeHigh, FaHandPointer, FaKey,
    FaLayerGroup, FaLifeRing, FaLock, FaMobileScreen, FaRobot, FaRocket, FaShieldHalved, FaStairs, FaStopwatch, FaTextHeight, FaToggleOn, FaVolumeHigh, FaVrCardboard, FaWandMagicSparkles, FaWind,
} from 'react-icons/fa6';
import { gates, type Gate } from '../../data/portfolio';
import { useAutoplay } from '../../hooks/useAutoplay';
import DotCloud, { type Pointer } from '../dots/DotCloud';
import { shapeOf, type Shape } from '../dots/shape';
import Button from '../ui/Button';
import IconTile from '../ui/IconTile';
import PlayToggle from '../ui/PlayToggle';
import Reveal from '../ui/Reveal';
import InterfaceDemo from './InterfaceDemo';
import ScaleDemo from './ScaleDemo';
import SecurityLayers from './SecurityLayers';
import TestRun from './TestRun';

/** The icon of each gate, then one for each of its checks, in the order of src/data/portfolio.ts. */
const icons: Record<Gate['id'], { gate: IconType; checks: IconType[] }> = {
    security: { gate: FaShieldHalved, checks: [FaBullseye, FaMobileScreen, FaCloud, FaKey, FaLock, FaBoxesStacked] },
    testing: { gate: FaFlask, checks: [FaCubes, FaRobot, FaBug, FaHandPointer, FaDroplet, FaGaugeHigh] },
    interface: { gate: FaWandMagicSparkles, checks: [FaLayerGroup, FaWind, FaTextHeight, FaVrCardboard, FaStopwatch, FaVolumeHigh] },
    scale: { gate: FaExpand, checks: [FaStairs, FaToggleOn, FaDatabase, FaLifeRing, FaChartLine, FaEarthAsia] },
};
const demos: Record<Gate['id'], ReactNode> = {
    security: <SecurityLayers />,
    testing: <TestRun />,
    interface: <InterfaceDemo />,
    scale: <ScaleDemo />,
};
const tile = 'relative grid size-12 place-items-center rounded-[18px] border text-xl transition-[translate,scale,background-color,color,box-shadow] duration-300 sm:size-[72px] sm:text-[28px]';

/** The line that joins a stop to the one before it. */
function Track({ done }: { done: boolean }) {
    return (
        <span className="absolute top-6 right-[calc(50%+2rem)] left-[calc(-50%+2rem)] h-0.5 overflow-hidden rounded bg-line-strong sm:top-9 sm:right-[calc(50%+3rem)] sm:left-[calc(-50%+3rem)]" aria-hidden>
            <span className={`block size-full origin-left bg-accent transition-transform duration-700 ${done ? '' : 'scale-x-0'}`} />
        </span>
    );
}

/** Four gates on the way to a release. Each is a picture made of dots, with a demo one step away. The rocket lights up after the last one. */
export default function ReleaseGates() {
    const { ref, index, select, playing, frozen, toggle } = useAutoplay<HTMLDivElement>({ length: gates.length, interval: 5200 });
    const rail = useRef<HTMLOListElement>(null);
    const pointer = useRef<Pointer>(null);
    const made = useRef(new Map<number, Shape>());
    const [shape, setShape] = useState<Shape | null>(null);
    const [trying, setTrying] = useState(false);
    const [passed, setPassed] = useState<number[]>([]);
    const gate = gates[index];
    const ready = passed.length === gates.length;

    useEffect(() => {
        if (!made.current.has(index)) made.current.set(index, shapeOf(gates[index].id, rail.current!.querySelectorAll('button')[index].querySelector('svg')!));
        setShape(made.current.get(index)!);
        setPassed((before) => (before.includes(index) ? before : [...before, index]));
    }, [index]);

    const follow = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        const box = event.currentTarget.getBoundingClientRect();
        pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    return (
        <div className="relative isolate">
            <div className="backdrop backdrop-band" aria-hidden />
            <div ref={ref} className="shell">
                <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_auto]">
                    <Reveal className="lg:self-end"><h3 className="max-w-[12ch] text-section leading-[1.06]">Nothing ships until it passes</h3></Reveal>
                    <div onPointerMove={follow} onPointerLeave={() => (pointer.current = null)} className="grid min-h-[min(88vw,420px)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[480px]">
                        {trying
                            ? <div key={gate.id} className="rise min-w-0 self-center overflow-hidden rounded-panel border border-line bg-bg">{demos[gate.id]}</div>
                            : <div className="relative">{shape && <DotCloud shape={shape} pointer={pointer} frozen={frozen} className="absolute inset-0 size-full" />}</div>}
                    </div>
                    <Reveal className="lg:self-start">
                        <div aria-live={playing ? 'off' : 'polite'} className="min-h-[13rem] sm:min-h-[11rem]">
                            <div key={gate.id} className="rise">
                                <h4 className="font-display text-card font-semibold text-accent">{gate.title}</h4>
                                <p className="mt-2 max-w-[46ch] text-lead">{gate.text}</p>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-3">
                            <Button
                                variant={trying ? 'secondary' : 'primary'}
                                onClick={() => {
                                    select(index);
                                    setTrying(!trying);
                                    pointer.current = null;
                                }}
                            >
                                {trying ? <><FaArrowLeft aria-hidden /> Back</> : <>See it work <FaArrowRight aria-hidden /></>}
                            </Button>
                            <PlayToggle playing={playing} onToggle={toggle} label="the tour of release checks" />
                        </div>
                    </Reveal>
                </div>
                <ol ref={rail} className="mt-10 flex">
                    {gates.map(({ id, label }, i) => {
                        const Icon = icons[id].gate;
                        return (
                            <li key={id} className="relative flex-1">
                                {i > 0 && <Track done={passed.includes(i)} />}
                                <button type="button" aria-pressed={i === index} onClick={() => select(i)} className="group flex w-full flex-col items-center gap-3 text-sm text-muted transition-colors hover:text-ink aria-pressed:text-ink sm:text-base">
                                    <span className={`${tile} border-line bg-surface text-accent group-hover:-translate-y-1 group-aria-pressed:scale-110 group-aria-pressed:border-primary group-aria-pressed:bg-primary group-aria-pressed:text-on-primary group-aria-pressed:shadow-[0_14px_34px_-10px_var(--g2)]`}>
                                        <Icon aria-hidden />
                                        {passed.includes(i) && <span className="rise absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[11px] text-bg" aria-hidden><FaCheck /></span>}
                                    </span>
                                    {label}
                                </button>
                            </li>
                        );
                    })}
                    <li className={`relative flex flex-1 flex-col items-center gap-3 text-sm sm:text-base ${ready ? 'text-ink' : 'text-muted'}`}>
                        <Track done={ready} />
                        <span className={`${tile} delay-500 ${ready ? '-translate-y-1.5 border-transparent bg-(image:--gradient) text-[#05070d] shadow-[0_18px_44px_-8px_var(--g2)] in-data-[palette=white]:text-white' : 'border-dashed border-line-strong text-muted'}`}><FaRocket aria-hidden /></span>
                        {ready ? 'Ship it' : 'Not yet'}
                    </li>
                </ol>
                {/* All four lists share one place, so that the page never changes height during the tour. */}
                <div className="mt-12 grid">
                    {gates.map(({ id, checks }, i) => (
                        <dl key={id} className={`grid content-start gap-x-10 gap-y-7 [grid-area:1/1] sm:grid-cols-2 lg:grid-cols-3 ${i === index ? '' : 'invisible'}`}>
                            {checks.map(({ title, text }, order) => (
                                <div key={title} className={`flex gap-4 ${i === index ? 'rise' : ''}`} style={{ animationDelay: `${0.1 + order * 0.05}s` }}>
                                    <IconTile icon={icons[id].checks[order]} />
                                    <div>
                                        <dt className="font-medium">{title}</dt>
                                        <dd className="mt-0.5 text-base text-muted">{text}</dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                    ))}
                </div>
            </div>
        </div>
    );
}
