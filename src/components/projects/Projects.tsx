import { projects } from '../../data/portfolio';
import Industries from '../industries/Industries';
import Reveal from '../ui/Reveal';
import Section from '../ui/Section';
import Deck from './Deck';
import Lumen from './Lumen';
import NutriLens from './NutriLens';
import NxnGym from './NxnGym';
import ProjectCard from './ProjectCard';
import Tambola from './Tambola';

const [nutriLens, ...others] = projects;

export default function Projects() {
    return (
        <Section id="projects" title="Apps of my own, and work for others." intro="The newest app first, then the rest of my own, then what each larger job needed from me.">
            <div id="nxn-gym">
                <Deck>
                    <NxnGym />
                    <NutriLens project={nutriLens} />
                    <Lumen />
                    <Tambola />
                </Deck>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
                {others.map((project, index) => (
                    <li key={project.name}>
                        <Reveal className="h-full" delay={(index % 2) * 0.07}><ProjectCard project={project} /></Reveal>
                    </li>
                ))}
            </ul>
            <Industries />
        </Section>
    );
}
