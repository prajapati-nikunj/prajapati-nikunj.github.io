import { FaArrowDown } from 'react-icons/fa6';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import Button from '../ui/Button';
import NxnCrew from './NxnCrew';

/** Introduces the newest app right after the first screen. The full showcase is in Projects. */
export default function NxnTeaser() {
    const { x, handlers } = usePointerTilt();
    return (
        <section aria-labelledby="nxn-teaser-title" className="shell pt-20 pb-6">
            {/* The clip leaves the top open, so the characters can stand taller than the panel. */}
            <div
                {...handlers}
                className="grid gap-x-8 rounded-[28px] bg-[linear-gradient(120deg,#d9581f,#a83716_52%,#5c1f0c)] px-6 text-white [clip-path:inset(-140px_0_0_0_round_28px)] sm:px-10 md:min-h-[250px] md:grid-cols-[1fr_minmax(0,1fr)] lg:px-14"
            >
                <div className="self-center py-8 max-md:order-2 max-md:pt-5">
                    <h2 id="nxn-teaser-title" className="text-section">Meet NxN Gym</h2>
                    <p className="mt-3 max-w-[40ch] text-lead text-white/90">My newest iOS app: a friendly workout and recovery coach, with a cast of its own.</p>
                    <Button href="#nxn-gym" variant="inverse" className="mt-6">
                        See the app <FaArrowDown aria-hidden />
                    </Button>
                </div>
                <div className="relative max-md:h-[190px]">
                    <NxnCrew pointer={x} className="absolute bottom-0 left-1/2 w-[min(460px,108%)] -translate-x-1/2 md:-bottom-6 md:w-[min(500px,118%)]" />
                </div>
            </div>
        </section>
    );
}
