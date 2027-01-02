import { useId, useState } from 'react';
import { useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { FaCheck, FaPersonRunning } from 'react-icons/fa6';
import { usePointerTilt } from '../../hooks/usePointerTilt';

const sizes = ['Small', 'Default', 'Large', 'Extra large', 'Accessibility'];
const scales = [0.86, 1, 1.18, 1.42, 1.72];

/** A glass card whose layout rearranges itself as the text grows. */
export default function InterfaceDemo() {
    const [size, setSize] = useState(1);
    const slider = useId();
    const { x, y, handlers } = usePointerTilt();
    const rotateY = useTransform(x, (value) => value * 12);
    const rotateX = useTransform(y, (value) => value * -10);
    const stacked = size > 2;

    return (
        <div {...handlers} className="grid min-h-[360px] grid-rows-[1fr_auto]">
            <div className="glass-scene grid place-items-center overflow-hidden px-5 py-7 perspective-[900px]">
                <m.div style={{ rotateX, rotateY, fontSize: `${scales[size]}rem` }} className="glass-card w-full max-w-[380px] p-[1.1em] text-white">
                    <m.div layout transition={{ type: 'spring', stiffness: 260, damping: 26 }} className={`flex gap-[0.8em] ${stacked ? 'flex-col items-start' : 'items-center'}`}>
                        <span className="grid size-[2.6em] shrink-0 place-items-center rounded-[0.8em] bg-white text-[#0c1a33]" aria-hidden><FaPersonRunning className="text-[1.25em]" /></span>
                        <span className="leading-tight">
                            <strong className="block text-[1.06em] font-semibold">Evening run</strong>
                            <span className="text-[0.94em]">Today at 6, by the river</span>
                        </span>
                    </m.div>
                    <m.span layout transition={{ type: 'spring', stiffness: 260, damping: 26 }} className="mt-[1em] flex min-h-11 items-center justify-center gap-2 rounded-[0.8em] bg-white px-4 py-2 font-semibold text-[#0c1a33]" aria-hidden>
                        <FaCheck /> I’m in
                    </m.span>
                </m.div>
            </div>
            <div className="border-t border-line px-6 py-4">
                <label htmlFor={slider} className="flex justify-between gap-4 text-base">Text size <span className="text-muted">{sizes[size]}</span></label>
                <input id={slider} type="range" min={0} max={sizes.length - 1} step={1} value={size} aria-valuetext={sizes[size]} onChange={(event) => setSize(Number(event.target.value))} className="h-11 w-full accent-(--accent)" />
            </div>
        </div>
    );
}
