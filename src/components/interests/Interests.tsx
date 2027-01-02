import { useRef, useState, type ComponentType, type PointerEvent } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6';
import { interests, type Interest } from '../../data/portfolio';
import { useAutoplay } from '../../hooks/useAutoplay';
import DotCloud, { type Pointer } from '../dots/DotCloud';
import Button from '../ui/Button';
import PlayToggle from '../ui/PlayToggle';
import Reveal from '../ui/Reveal';
import { shapes } from './clouds';
import MeasureDemo from './MeasureDemo';
import OfflineDemo from './OfflineDemo';
import RoomDemo from './RoomDemo';
import SignalDemo from './SignalDemo';
import SketchDemo from './SketchDemo';

const demos: Record<Interest['id'], ComponentType> = {
    offline: OfflineDemo,
    spatial: MeasureDemo,
    ai: SketchDemo,
    sensors: SignalDemo,
    agents: RoomDemo,
};

/** One large picture made of dots that becomes each interest in turn. The working demos wait behind one button. */
export default function Interests() {
    const { ref, index, select, playing, frozen, toggle } = useAutoplay<HTMLDivElement>({ length: interests.length, interval: 5200 });
    const [trying, setTrying] = useState(false);
    const pointer = useRef<Pointer>(null);
    const { id, text, hint } = interests[index];
    const Demo = demos[id];

    const follow = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;
        const box = event.currentTarget.getBoundingClientRect();
        pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const tryIt = () => {
        // Choosing the one on screen also stops the tour.
        select(index);
        setTrying(!trying);
        pointer.current = null;
    };

    return (
        <section id="interests" aria-labelledby="interests-title" className="relative isolate">
            <div className="backdrop backdrop-band" aria-hidden />
            <div ref={ref} className="shell grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-6 py-[calc(var(--space-section)*0.75)] lg:min-h-[min(100svh,900px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:grid-rows-[auto_auto] lg:content-center">
                <Reveal className="lg:self-end"><h2 id="interests-title" className="max-w-[12ch] text-section">What holds my interest</h2></Reveal>
                <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                    {trying ? (
                        <div key={id} className="rise overflow-hidden rounded-[28px] border border-line bg-surface shadow-lift lg:h-[620px]"><Demo /></div>
                    ) : (
                        <div onPointerMove={follow} onPointerLeave={() => (pointer.current = null)} className="h-[min(86vw,400px)] lg:-mr-[calc(var(--edge)*0.6)] lg:h-[min(720px,78svh)]">
                            <DotCloud shape={shapes[id]} pointer={pointer} frozen={frozen} className="block size-full mask-[linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]" />
                        </div>
                    )}
                </div>
                <Reveal className="lg:self-start">
                    <ul>
                        {interests.map((interest, i) => (
                            <li key={interest.id}>
                                <button
                                    type="button"
                                    aria-pressed={i === index}
                                    onClick={() => select(i)}
                                    className="min-h-11 py-1 text-left font-display text-card font-medium tracking-tight text-muted transition-colors duration-500 hover:text-ink aria-pressed:text-accent"
                                >
                                    {interest.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                    <p key={`${id}-${trying}`} aria-live={playing ? 'off' : 'polite'} className="rise mt-6 min-h-[3.4em] max-w-[34ch] text-lead">{trying ? hint : text}</p>
                    <div className="mt-5 flex items-center gap-3">
                        <Button onClick={tryIt} variant={trying ? 'secondary' : 'primary'}>
                            {trying ? <><FaArrowLeft aria-hidden /> Back</> : <>Try it <FaArrowRight aria-hidden /></>}
                        </Button>
                        {!trying && <PlayToggle playing={playing} onToggle={toggle} label="the tour of interests" />}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
