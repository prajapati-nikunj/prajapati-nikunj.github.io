import type { ReactNode } from 'react';

interface TagProps {
    children: ReactNode;
    /** Position in a list that should appear one item at a time. */
    order?: number;
}

export default function Tag({ children, order }: TagProps) {
    const entrance = order === undefined ? {} : { style: { animationDelay: `${order * 0.05}s` } };
    return <li {...entrance} className={`${order === undefined ? '' : 'rise '}rounded-lg border border-line px-2.5 py-1 text-sm text-muted`}>{children}</li>;
}
