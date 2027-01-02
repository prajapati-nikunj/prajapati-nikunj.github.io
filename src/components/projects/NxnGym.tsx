import { AnimatePresence, useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { useAutoplay } from '../../hooks/useAutoplay';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import PhoneFrame from '../ui/PhoneFrame';
import PlayToggle from '../ui/PlayToggle';
import NxnCrew from './NxnCrew';
import { screens } from './NxnScreens';

const STEP_MS = 4600;

/** The newest app, in its own colours, running through its screens inside a phone that turns with the pointer. */
export default function NxnGym() {
    const { ref, index, select, playing, running, frozen, toggle } = useAutoplay<HTMLElement>({ length: screens.length, interval: STEP_MS });
    const { x, y, handlers } = usePointerTilt();
    const rotateY = useTransform(x, (value) => value * 16 - 7);
    const rotateX = useTransform(y, (value) => value * -9);
    const screen = screens[index];

    return (
        <article
            ref={ref}
            {...handlers}
            data-paused={frozen}
            className="relative isolate grid grid-cols-[minmax(0,1fr)] gap-8 overflow-hidden rounded-[28px] bg-[linear-gradient(155deg,#d9581f,#a83716_46%,#5c1f0c)] px-6 pt-8 text-white sm:px-10 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12 lg:px-14 lg:pt-14"
        >
            <div className="flex flex-col">
                <h3 className="text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none tracking-tight">NxN Gym</h3>
                <p className="mt-5 max-w-[46ch] text-lead text-white/90">
                    A friendly workout and recovery coach. Eleven guided exercises, sets and holds you can adjust, weekly progress, and a chat with your therapist.
                </p>
                <p className="mt-3 text-white/90">Design preview of my new iOS app, going open source soon.</p>
                <div role="group" aria-label="NxN Gym screens" className="mt-7 flex flex-wrap gap-2">
                    {screens.map(({ label }, i) => (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={i === index}
                            onClick={() => select(i)}
                            className="relative min-h-11 overflow-hidden rounded-control border border-white/35 px-3 text-base transition-colors hover:border-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-[#5c1f0c]"
                        >
                            {label}
                            {i === index && running && (
                                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left bg-[#e8590c]" style={{ animation: `progress ${STEP_MS}ms linear both` }} />
                            )}
                        </button>
                    ))}
                    <PlayToggle playing={playing} onToggle={toggle} label="the NxN Gym demo" />
                </div>
                <NxnCrew pointer={x} cue={index} className="relative mt-auto -mb-3 w-full max-w-[600px] self-center max-lg:hidden" />
            </div>
            <div className="mx-auto perspective-[1100px] lg:pb-14">
                <m.div style={{ rotateX, rotateY }} initial={{ opacity: 0, y: 90 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ type: 'spring', stiffness: 90, damping: 17 }}>
                    <div className="phone-float">
                        <PhoneFrame className="w-[min(312px,76vw)]">
                            <div role="img" aria-label={screen.description} className="absolute inset-0">
                                <AnimatePresence initial={false}>
                                    <m.div
                                        key={screen.label}
                                        className="absolute inset-0"
                                        initial={{ x: '100%' }}
                                        animate={{ x: 0 }}
                                        exit={{ x: '-30%' }}
                                        transition={{ type: 'spring', stiffness: 230, damping: 30 }}
                                    >
                                        {screen.view}
                                    </m.div>
                                </AnimatePresence>
                            </div>
                        </PhoneFrame>
                    </div>
                </m.div>
            </div>
            <NxnCrew pointer={x} cue={index} className="relative -mb-2 w-full max-w-[520px] justify-self-center lg:hidden" />
        </article>
    );
}
