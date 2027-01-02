import { FaCheck } from 'react-icons/fa6';
import { languages, personalInfo, questions, quickStats } from '../data/portfolio';
import BuiltNumbers from './BuiltNumbers';
import Reveal from './ui/Reveal';

const stats = [
    { value: quickStats.yearsExperience, label: 'years in production' },
    { value: quickStats.projectsDelivered, label: 'projects delivered' },
    { value: '99.2%', label: 'crash-free sessions, or better' },
    { value: '6', label: 'engineers mentored' },
];

export default function About() {
    return (
        <section id="about" aria-labelledby="about-title" className="py-[calc(var(--space-section)/2)]">
            <div className="shell">
                <Reveal className="grid items-start gap-x-16 gap-y-6 lg:grid-cols-[1.25fr_1fr]">
                    <h2 id="about-title" className="max-w-[18ch] text-section">The problems I like are rarely clean.</h2>
                    <div>
                        <p className="text-lead text-muted">{personalInfo.summary}</p>
                        <p className="mt-4 text-base text-muted">
                            Based in {personalInfo.location}. I speak {languages.map((l) => l.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.
                        </p>
                    </div>
                </Reveal>
                <div className="my-[clamp(3.5rem,6vw,5.5rem)]"><BuiltNumbers items={stats} /></div>
                <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.25fr]">
                    <p className="max-w-[26ch] text-card font-medium">The question used to be “does this feature work?” These days it is closer to:</p>
                    <ul className="grid gap-x-8 sm:grid-cols-2">
                        {questions.map((question) => (
                            <li key={question} className="flex items-start gap-3 border-t border-line py-4">
                                <FaCheck className="mt-1.5 shrink-0 text-sm text-accent" aria-hidden />
                                {question}
                            </li>
                        ))}
                    </ul>
                </Reveal>
            </div>
        </section>
    );
}
