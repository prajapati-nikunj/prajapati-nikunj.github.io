import { FaEnvelope, FaPhone } from 'react-icons/fa6';
import { BOOKING_LINK } from '../config/site';
import { personalInfo } from '../data/portfolio';
import ScanPortrait from './ScanPortrait';
import Button from './ui/Button';
import Reveal from './ui/Reveal';

export default function Contact() {
    return (
        <section id="contact" aria-labelledby="contact-title" className="relative isolate py-[calc(var(--space-section)/2)]">
            <div className="backdrop backdrop-band" aria-hidden />
            <div className="shell grid items-center gap-x-16 gap-y-12 lg:grid-cols-[1.25fr_1fr]">
                <Reveal>
                    <p className="flex items-center gap-2.5 font-medium">
                        <span className="size-2.5 rounded-full bg-accent" aria-hidden />
                        {personalInfo.availability}
                    </p>
                    <h2 id="contact-title" className="mt-6 max-w-[18ch] text-section">
                        What’s the difficult thing you’re <span className="text-gradient">trying to make work?</span>
                    </h2>
                    <p className="mt-6 max-w-[52ch] text-lead text-muted">
                        If it involves mobile, awkward data, unreliable networks, sensors, spatial computing, or AI that has to hold up outside a demo, I’d probably enjoy working on it.
                    </p>
                    <div className="mt-9 flex flex-wrap gap-3 max-sm:*:flex-1">
                        <Button href={BOOKING_LINK}><FaPhone aria-hidden /> Book a Call</Button>
                        <Button href={`mailto:${personalInfo.email}`} variant="secondary"><FaEnvelope aria-hidden /> Email Me</Button>
                    </div>
                </Reveal>
                <Reveal delay={0.08} className="mx-auto w-full max-w-[440px]"><ScanPortrait /></Reveal>
            </div>
        </section>
    );
}
