import { FaArrowUp } from 'react-icons/fa6';
import { personalInfo } from '../data/portfolio';
import Copyright from './ui/Copyright';
import LocalTime from './ui/LocalTime';
import Wordmark from './ui/Wordmark';
import VisitorCounter from './VisitorCounter';

const social = [
    { label: 'LinkedIn', href: personalInfo.linkedin },
    { label: 'GitHub', href: personalInfo.github },
    { label: 'X', href: personalInfo.twitter },
];

export default function Footer() {
    return (
        <footer>
            <div className="mt-10"><VisitorCounter /></div>
            {/* The crowd of visitors stands on this line. */}
            <div className="border-t border-line-strong" />
            <div className="shell flex flex-wrap items-center gap-x-8 gap-y-3 py-8 text-base text-muted">
                <div className="flex flex-wrap gap-x-8 gap-y-1 max-lg:w-full">
                    <Copyright />
                    <LocalTime />
                </div>
                <ul className="flex gap-6 lg:ml-auto">
                    {social.map(({ label, href }) => (
                        <li key={label}>
                            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-ink">{label}</a>
                        </li>
                    ))}
                </ul>
                <a href="#home" className="inline-flex min-h-11 items-center gap-2 font-medium text-ink max-lg:ml-auto">
                    Back to top <FaArrowUp className="text-sm" aria-hidden />
                </a>
            </div>
            <Wordmark first="Nikunj" last="Prajapati" />
        </footer>
    );
}
