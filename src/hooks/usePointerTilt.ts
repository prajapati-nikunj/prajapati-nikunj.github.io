import type { PointerEvent } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

const spring = { stiffness: 120, damping: 18, mass: 0.6 };

/** Pointer position over an element as two springs from -1 to 1, resting at 0. */
export function usePointerTilt() {
    const targetX = useMotionValue(0);
    const targetY = useMotionValue(0);
    const x = useSpring(targetX, spring);
    const y = useSpring(targetY, spring);

    const handlers = {
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
            if (event.pointerType === 'touch') return;
            const box = event.currentTarget.getBoundingClientRect();
            targetX.set(((event.clientX - box.left) / box.width) * 2 - 1);
            targetY.set(((event.clientY - box.top) / box.height) * 2 - 1);
        },
        onPointerLeave: () => {
            targetX.set(0);
            targetY.set(0);
        },
    };
    return { x, y, handlers };
}
