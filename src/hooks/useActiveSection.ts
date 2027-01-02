import { useCallback, useEffect, useRef, useState } from 'react';

/** The last section whose top edge has passed 40% of the viewport height. */
function sectionInView(ids: readonly string[]): string {
    const { scrollY, innerHeight } = window;
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return ids[ids.length - 1];

    let current = ids[0];
    for (const id of ids) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= innerHeight * 0.4) current = id;
    }
    return current;
}

/**
 * Tracks which section is on screen. After a menu click the highlight stays on the
 * destination until scrolling settles, instead of flashing every section on the way.
 */
export function useActiveSection(ids: readonly string[]) {
    const [active, setActive] = useState(ids[0]);
    const held = useRef(false);
    const timer = useRef<number | undefined>(undefined);

    const settle = useCallback((ms: number) => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
            held.current = false;
            setActive(sectionInView(ids));
        }, ms);
    }, [ids]);

    useEffect(() => {
        const onScroll = () => {
            if (held.current) settle(150);
            else setActive(sectionInView(ids));
        };
        const onUserInput = () => {
            held.current = false;
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('wheel', onUserInput, { passive: true });
        window.addEventListener('touchmove', onUserInput, { passive: true });
        return () => {
            window.clearTimeout(timer.current);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('wheel', onUserInput);
            window.removeEventListener('touchmove', onUserInput);
        };
    }, [ids, settle]);

    const goTo = useCallback((id: string) => {
        held.current = true;
        setActive(id);
        settle(600);
    }, [settle]);

    return { active, goTo };
}
