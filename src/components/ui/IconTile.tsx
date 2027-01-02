import type { IconType } from 'react-icons';

interface IconTileProps {
    icon: IconType;
    /** Filled with the theme's gradient, for what should be seen first. */
    bright?: boolean;
    className?: string;
}

/** An icon on a small rounded tile. It repeats what the text beside it says, so it is hidden from screen readers. */
export default function IconTile({ icon: Icon, bright, className = '' }: IconTileProps) {
    return (
        <span
            aria-hidden
            className={`grid shrink-0 place-items-center ${bright ? 'size-14 rounded-2xl bg-(image:--gradient) text-2xl text-[#05070d] in-data-[palette=white]:text-white' : 'size-12 rounded-[14px] border border-line bg-surface text-xl text-accent'} ${className}`}
        >
            <Icon />
        </span>
    );
}
