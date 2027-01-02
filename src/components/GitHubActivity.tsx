import { FaGithub } from 'react-icons/fa6';
import { personalInfo } from '../data/portfolio';
import Button from './ui/Button';
import Reveal from './ui/Reveal';

export default function GitHubActivity() {
    return (
        <section id="github" aria-labelledby="github-title" className="shell py-12">
            <Reveal>
                <div className="flex flex-wrap items-center justify-between gap-6 border-y border-line py-10">
                    <div>
                        <h2 id="github-title" className="text-section">Open code.</h2>
                        <p className="mt-3 max-w-[46ch] text-lead text-muted">I share my own work on GitHub, from full SwiftUI apps to a component library.</p>
                    </div>
                    <Button href={personalInfo.github} variant="secondary">
                        <FaGithub aria-hidden /> See my GitHub
                    </Button>
                </div>
            </Reveal>
        </section>
    );
}
