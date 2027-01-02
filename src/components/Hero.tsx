import { FaArrowDown, FaArrowRight, FaFileArrowDown } from 'react-icons/fa6';
import { RESUME_FILE } from '../config/site';
import { personalInfo } from '../data/portfolio';
import Greeting from './festival/Greeting';
import ScanPortrait from './ScanPortrait';
import Button from './ui/Button';

/** Plain CSS, so the first screen never waits for the animation library. */
const rise = (delay: number) => ({ style: { animationDelay: `${delay}s` } });

export default function Hero() {
    return (
        <section id="home" aria-label="Introduction" className="relative">
            <div className="backdrop" aria-hidden />
            <div className="shell grid items-center gap-12 pt-24 pb-16 md:pt-32 lg:min-h-[min(100svh,900px)] lg:grid-cols-[1.32fr_1fr] lg:gap-16 lg:pt-28 lg:pb-14">
                <div>
                    <div {...rise(0)} className="rise mb-3 empty:hidden"><Greeting /></div>
                    <div {...rise(0)} className="rise mb-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-base">
                        <p className="flex items-center gap-2.5 text-muted">
                            <span className="relative flex size-2.5" aria-hidden>
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                                <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
                            </span>
                            {personalInfo.availability}
                        </p>
                        <a href="#nxn-gym" className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#b83d17] px-4 font-medium text-white transition-colors hover:bg-[#9c3212]">
                            New app: NxN Gym <FaArrowRight className="text-sm" aria-hidden />
                        </a>
                    </div>
                    <h1 {...rise(0.06)} className="rise text-hero">
                        I build software for the moments when <span className="text-gradient">ordinary software breaks.</span>
                    </h1>
                    <p {...rise(0.14)} className="rise mt-7 max-w-[54ch] text-lead text-muted">
                        <strong className="font-semibold text-ink">I’m Nikunj Prajapati, a lead software engineer for iOS and AI.</strong>{' '}
                        I ship systems that hold up in the real world: offline, in bad conditions, wired into sensors, and with AI that does more than talk.
                    </p>
                    <div {...rise(0.22)} className="rise mt-9 flex flex-wrap gap-3 max-sm:*:flex-1">
                        <Button href="#projects">
                            View projects <FaArrowDown aria-hidden />
                        </Button>
                        <Button href={RESUME_FILE} download="Nikunj-Prajapati-Resume.pdf" variant="secondary">
                            Download résumé <FaFileArrowDown aria-hidden />
                        </Button>
                    </div>
                </div>
                <div {...rise(0.18)} className="rise mx-auto w-full max-w-[440px] lg:max-w-none">
                    <ScanPortrait />
                </div>
            </div>
        </section>
    );
}
