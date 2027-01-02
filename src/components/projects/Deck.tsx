import { Children, Fragment, useEffect, useRef, type FocusEvent, type ReactNode } from 'react';

/**
 * Stacks its children like cards while the page scrolls: each one stops under the menu and the next slides over it.
 * A card taller than the screen stops once its lower edge is in view. On small screens they simply follow each other.
 */
export default function Deck({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const sizes = new ResizeObserver((entries) => {
            for (const { target } of entries) {
                const card = target as HTMLElement;
                card.style.setProperty('--card', `${card.offsetHeight}px`);
            }
        });
        ref.current!.querySelectorAll('.deck-card').forEach((card) => sizes.observe(card));
        return () => sizes.disconnect();
    }, []);

    /** With the keyboard you can reach a card that is already covered, so bring it back into view. */
    const uncover = (event: FocusEvent<HTMLDivElement>) => {
        if (!event.target.matches(':focus-visible')) return;
        const card = event.target.closest('.deck-card');
        const next = card?.nextElementSibling?.nextElementSibling;
        if (next && next.getBoundingClientRect().top < event.target.getBoundingClientRect().bottom) card!.previousElementSibling!.scrollIntoView();
    };

    return (
        <div ref={ref} onFocus={uncover}>
            {Children.map(children, (child) => (
                <Fragment>
                    {/* A card that is stuck reports where it is stuck, so this marks where it really starts. */}
                    <div className="deck-start" />
                    <div className="deck-card">{child}</div>
                </Fragment>
            ))}
        </div>
    );
}
