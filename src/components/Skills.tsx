import * as m from 'framer-motion/m';
import { skills, stack } from '../data/portfolio';
import { useAutoplay } from '../hooks/useAutoplay';
import SkillGalaxy, { bodyOf, type SkillGroup } from './galaxy/SkillGalaxy';
import { bodies } from './galaxy/art';
import PlayToggle from './ui/PlayToggle';
import Reveal from './ui/Reveal';
import Tag from './ui/Tag';

const groups: SkillGroup[] = Array.from(new Set(skills.map((skill) => skill.category))).map((name) => ({
    name,
    items: skills.filter((skill) => skill.category === name).map((skill) => skill.name),
}));

export default function Skills() {
    // On phones the tour stays off: the list under the galaxy would jump up and down.
    const { ref, index: selected, select, playing, frozen, toggle } = useAutoplay<HTMLDivElement>({
        length: groups.length,
        interval: 6500,
        start: 1,
        enabled: window.matchMedia('(min-width: 768px)').matches,
    });

    return (
        <section id="skills" aria-labelledby="skills-title" className="py-[calc(var(--space-section)/2)]">
            <Reveal className="shell mb-10 grid items-end gap-x-16 gap-y-5 md:mb-14 lg:grid-cols-[1.25fr_1fr]">
                <h2 id="skills-title" className="max-w-[18ch] text-section">Apple platforms at the core, AI all the way through.</h2>
                <p className="max-w-[58ch] text-lead text-muted">Native iOS is the sun, every other field is a planet, and the stream of light through them all is AI. Pick one and fly there.</p>
            </Reveal>
            {/* The galaxy fills the window. On wide screens the list floats over its left side. */}
            <div className="relative flex flex-col gap-6 overflow-hidden lg:block">
                <div className="shell lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-1/2 lg:z-1 lg:flex lg:-translate-x-1/2 lg:items-center">
                    <div role="group" aria-label="Skill fields" className="flex flex-wrap gap-2 lg:pointer-events-auto lg:w-[250px] lg:flex-col lg:gap-0.5 lg:text-white">
                        {groups.map((group, index) => (
                            <button
                                key={group.name}
                                type="button"
                                aria-pressed={index === selected}
                                onClick={() => select(index)}
                                className="relative flex min-h-11 items-center gap-3 rounded-control border border-line px-4 text-left transition-colors aria-pressed:text-on-primary lg:min-h-12 lg:border-transparent lg:hover:bg-white/10"
                            >
                                {index === selected && (
                                    <m.span layoutId="skill-field" className="absolute inset-0 rounded-control bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
                                )}
                                {/* The field's own planet, in small */}
                                <span aria-hidden className="relative size-3 shrink-0 rounded-full shadow-[inset_-2px_-2px_3px_rgb(0_0_0/0.45)]" style={{ background: bodies[bodyOf(index)].tint }} />
                                <span className="relative">{group.name}</span>
                                <span className="relative ml-auto text-sm tabular-nums opacity-80">{group.items.length}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <div ref={ref} className="relative">
                    <SkillGalaxy groups={groups} selected={selected} onSelect={select} frozen={frozen} />
                    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[calc(var(--edge)+330px)] bg-linear-to-r from-[#04070f] from-65% to-transparent opacity-92 max-lg:hidden" />
                    <PlayToggle playing={playing} onToggle={toggle} label="the skills tour" className="absolute right-(--edge) bottom-6 hidden bg-black/50 text-white md:grid" />
                </div>
            </div>
            <div className="shell">
                <div aria-live={playing ? 'off' : 'polite'} className="mt-6 min-h-[210px] rounded-panel border border-line bg-surface p-5 md:sr-only">
                    <h3 className="mb-3 text-card">{groups[selected].name}</h3>
                    <ul key={selected} className="flex flex-wrap gap-2">{groups[selected].items.map((item, order) => <Tag key={item} order={order}>{item}</Tag>)}</ul>
                </div>
                <Reveal className="mt-10">
                    <dl>
                        {stack.map(({ label, items }) => (
                            <div key={label} className="grid gap-1 border-t border-line py-4 md:grid-cols-[250px_1fr] md:gap-10">
                                <dt className="font-medium">{label}</dt>
                                <dd className="text-muted">{items.join(', ')}</dd>
                            </div>
                        ))}
                    </dl>
                </Reveal>
            </div>
        </section>
    );
}
