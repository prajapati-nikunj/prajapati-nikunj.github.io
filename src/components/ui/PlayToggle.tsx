import { FaPause, FaPlay } from 'react-icons/fa6';

interface PlayToggleProps {
    playing: boolean;
    onToggle: () => void;
    /** What is being played, for screen readers. */
    label: string;
    className?: string;
}

export default function PlayToggle({ playing, onToggle, label, className = '' }: PlayToggleProps) {
    const Icon = playing ? FaPause : FaPlay;
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}
            className={`grid size-11 shrink-0 place-items-center rounded-control border border-current/35 text-sm transition-colors hover:border-current ${className}`}
        >
            <Icon aria-hidden />
        </button>
    );
}
