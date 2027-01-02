import { useState, type CSSProperties } from 'react';
import { useTransform, type MotionValue } from 'framer-motion';
import * as m from 'framer-motion/m';
import boy from '../../assets/nxn/crew-boy.webp';
import girl from '../../assets/nxn/crew-girl.webp';
import man from '../../assets/nxn/crew-man.webp';
import woman from '../../assets/nxn/crew-woman.webp';
import './nxn.css';

/** Position and width as a share of the group picture, so together they stand as they were drawn. */
const crew = [
    { src: boy, left: 5.73, top: 19.82, width: 24.74, depth: 16, pace: 1.7, lean: 1.1 },
    { src: girl, left: 28.26, top: 21.78, width: 19.47, depth: 9, pace: 1.4, lean: 1.4 },
    { src: man, left: 45.57, top: 1.07, width: 21.55, depth: -6, pace: 2.4, lean: 0.6 },
    { src: woman, left: 65.49, top: 2.93, width: 26.63, depth: 12, pace: 2, lean: 0.8 },
];

interface MemberProps {
    member: (typeof crew)[number];
    order: number;
    hopping: boolean;
    pointer: MotionValue<number>;
    onHop: () => void;
}

function Member({ member, order, hopping, pointer, onHop }: MemberProps) {
    const { src, left, top, width, depth, pace, lean } = member;
    const x = useTransform(pointer, (value) => value * depth);
    return (
        <m.div
            className="absolute"
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, x }}
            initial={{ y: '45%', opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ type: 'spring', stiffness: 210, damping: 15, delay: 0.1 + order * 0.13 }}
            onPointerEnter={onHop}
        >
            <m.div animate={{ y: hopping ? ['0%', '-9%', '0%', '-3%', '0%'] : '0%' }} transition={{ duration: 0.75, ease: 'easeInOut' }}>
                <img src={src} alt="" loading="lazy" fetchPriority="low" className="crew-idle block h-auto w-full" style={{ '--pace': `${pace}s`, '--lean': `${lean}deg` } as CSSProperties} />
            </m.div>
        </m.div>
    );
}

interface NxnCrewProps {
    pointer: MotionValue<number>;
    className?: string;
    /** Changing this makes one of the four jump. */
    cue?: number;
}

/** The four NxN Gym characters. Each jumps in, breathes, follows the pointer a little and hops when touched. */
export default function NxnCrew({ pointer, className = '', cue }: NxnCrewProps) {
    const [touched, setTouched] = useState<number | null>(null);
    const hopping = touched ?? (cue === undefined ? null : cue % crew.length);
    return (
        <div role="img" aria-label="The four NxN Gym characters in orange sportswear" className={`aspect-[3/2] ${className}`} onPointerLeave={() => setTouched(null)}>
            {crew.map((member, order) => (
                <Member key={member.src} member={member} order={order} pointer={pointer} hopping={hopping === order} onHop={() => setTouched(order)} />
            ))}
        </div>
    );
}
