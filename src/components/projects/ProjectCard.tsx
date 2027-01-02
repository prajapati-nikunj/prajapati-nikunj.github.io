import type { IconType } from 'react-icons';
import { FaArrowRight, FaCube, FaGhost, FaGithub } from 'react-icons/fa6';
import essentials from '../../assets/icons/essentials.webp';
import luminaSun from '../../assets/icons/lumina-sun.webp';
import nivasya from '../../assets/icons/nivasya.webp';
import type { Project } from '../../data/portfolio';
import Tag from '../ui/Tag';

const logos: Record<string, string> = { Essentials: essentials, Nivasya: nivasya, 'Lumina Sun': luminaSun };
const icons: Record<string, IconType> = { Ghost: FaGhost };

export default function ProjectCard({ project }: { project: Project }) {
    const logo = logos[project.name];
    const Icon = icons[project.name] ?? FaCube;

    return (
        <article className="gradient-border flex h-full flex-col rounded-[28px] bg-surface p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-8">
            {logo ? (
                <img src={logo} alt="" width={64} height={64} loading="lazy" className="size-16 rounded-[16px] bg-raised object-cover" />
            ) : (
                <span className="grid size-16 place-items-center rounded-[16px] bg-(image:--gradient) text-[26px] text-[#05070d]" aria-hidden><Icon /></span>
            )}
            <h3 className="mt-6 text-card">{project.name}</h3>
            <p className="mt-2 text-base text-muted">{project.text}</p>
            <ul className="mt-5 flex flex-wrap gap-2">{project.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</ul>
            {(project.github || project.caseStudy) && (
                <div className="mt-auto flex flex-wrap gap-x-6 pt-5 font-medium">
                    {project.caseStudy && (
                        <a href={project.caseStudy} className="inline-flex min-h-11 items-center gap-2 text-accent hover:underline">
                            Case study <FaArrowRight className="text-sm" aria-hidden /><span className="sr-only">for {project.name}</span>
                        </a>
                    )}
                    {project.github && (
                        <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-accent hover:underline">
                            <FaGithub aria-hidden /> Code<span className="sr-only"> for {project.name}</span>
                        </a>
                    )}
                </div>
            )}
        </article>
    );
}
