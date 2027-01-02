import type { ReactNode } from 'react';

interface PhoneFrameProps {
    children: ReactNode;
    className?: string;
}

/**
 * iPhone body drawn in CSS. Set the width with a class; everything else follows from it.
 * The bezel is measured from the phone itself, so it stays thin at every size, and the
 * screen keeps the exact shape of a real one, so nothing is cropped.
 */
export default function PhoneFrame({ children, className = '' }: PhoneFrameProps) {
    return (
        <div
            className={`@container relative aspect-[1272/2688] shrink-0 rounded-[17%/8%] bg-[linear-gradient(135deg,#8c9099,#2e3035_20%,#767a83_42%,#1d1e21_66%,#5b5f67)] shadow-lift ${className}`}
        >
            <div className="absolute inset-x-[1%] inset-y-[0.47%] rounded-[16.4%/7.7%] bg-black" />
            <div className="absolute inset-x-[2.6%] inset-y-[1.23%] overflow-hidden rounded-[15%/6.9%] bg-black">{children}</div>
        </div>
    );
}
