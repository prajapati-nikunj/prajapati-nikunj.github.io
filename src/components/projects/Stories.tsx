import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import * as m from 'framer-motion/m';
import { FaArrowRight, FaPlus } from 'react-icons/fa6';
import IconTile from '../ui/IconTile';
import { scenes } from '../industries/Scenes';
import { fieldStories, stories, type FieldStory, type Industry } from '../../data/portfolio';

/** How many to show before someone asks for the rest. */
const FIRST = 5;
/** Client work first, with the newest on top. */
const ordered: FieldStory[] = [...[...stories].reverse(), ...fieldStories];
const usual = ['The brief', 'My part', 'What changed'];

function StoryRow({ story, open, onToggle }: { story: FieldStory; open: boolean; onToggle: () => void }) {
    const headings = story.headings ?? usual;
    const parts = [story.brief, story.part, story.change].map((text, i) => ({ label: headings[i], text }));
    const Icon = scenes[story.industry].icon;
    return (
        <m.li layout="position" className="border-t border-line">
            <h4>
                <button type="button" aria-expanded={open} onClick={onToggle} className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-5 py-4 text-left md:grid-cols-[auto_1fr_250px_auto]">
                    <IconTile icon={Icon} className="max-md:row-span-2" />
                    <span className={`font-display text-card font-semibold tracking-tight transition-colors ${open ? 'text-accent' : 'group-hover:text-accent'}`}>{story.title}</span>
                    <span className="text-base text-muted max-md:col-start-2 max-md:row-start-2">{story.industry}, {story.years.replace(' - ', ' to ').replace('Present', 'now').replace(/^Now$/, 'now')}</span>
                    <FaPlus className={`text-muted max-md:col-start-3 max-md:row-span-2 max-md:row-start-1 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} aria-hidden />
                </button>
            </h4>
            <AnimatePresence initial={false}>
                {open && (
                    <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                        <dl className="grid gap-6 pt-1 pb-8 md:grid-cols-3 md:gap-8 md:pl-[68px]">
                            {parts.map(({ label, text }) => (
                                <div key={label}>
                                    <dt className="mb-1 font-medium">{label}</dt>
                                    <dd className="text-base text-muted">{text}</dd>
                                </div>
                            ))}
                            {story.lesson && (
                                <div className="border-l-2 border-accent pl-5 md:col-span-3">
                                    <dt className="sr-only">What it taught me</dt>
                                    <dd className="max-w-[60ch] font-display text-card leading-snug">{story.lesson}</dd>
                                </div>
                            )}
                            {story.link && (
                                <div className="md:col-span-3">
                                    <dt className="sr-only">See it</dt>
                                    <dd><a href={story.link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-accent underline-offset-4 hover:underline">{story.link.label} <FaArrowRight className="text-sm" aria-hidden /></a></dd>
                                </div>
                            )}
                        </dl>
                    </m.div>
                )}
            </AnimatePresence>
        </m.li>
    );
}

interface StoriesProps {
    /** Only the stories from this industry, or all of them. */
    industry: Industry | null;
    onShowAll: () => void;
}

/** The work itself, told as short stories. */
export default function Stories({ industry, onShowAll }: StoriesProps) {
    const [choice, setChoice] = useState({ industry: '', title: '' });
    const [all, setAll] = useState(false);
    const found = ordered.filter((story) => !industry || story.industry === industry.name);
    const list = all || industry ? found : found.slice(0, FIRST);
    // Choosing an industry opens its first story, until someone picks another one.
    const open = choice.industry === (industry?.name ?? '') ? choice.title : industry ? found[0].title : '';

    return (
        <div>
            <div className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-x-8 gap-y-2">
                <h3 aria-live="polite" className="text-[clamp(1.5rem,1.2rem+1vw,2.125rem)] tracking-tight">{industry ? `Stories from ${industry.name.toLowerCase()}` : 'The stories behind them'}</h3>
                {industry && <button type="button" onClick={onShowAll} className="min-h-11 font-medium text-accent underline-offset-4 hover:underline">Show every industry</button>}
            </div>
            <ul className="border-b border-line">
                {list.map((story) => (
                    <StoryRow key={story.title} story={story} open={open === story.title} onToggle={() => setChoice({ industry: industry?.name ?? '', title: open === story.title ? '' : story.title })} />
                ))}
            </ul>
            {list.length < found.length && (
                <button type="button" onClick={() => setAll(true)} className="mt-4 inline-flex min-h-11 items-center gap-2.5 font-medium text-accent">
                    <FaPlus className="text-sm" aria-hidden /> Show {found.length - list.length} more
                </button>
            )}
        </div>
    );
}
