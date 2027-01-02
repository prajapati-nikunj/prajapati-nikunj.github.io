import { useEffect, useState } from 'react';
import * as m from 'framer-motion/m';
import { navItems, RESUME_FILE, sectionIds } from '../config/site';
import { useActiveSection } from '../hooks/useActiveSection';
import ThemeSwitcher from './ThemeSwitcher';
import Logo from './ui/Logo';

/** A top bar on every size. On phones the links move to a tab bar within thumb reach. */
export default function Navigation() {
    const { active, goTo } = useActiveSection(sectionIds);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const update = () => setScrolled(window.scrollY > 12);
        update();
        // The sections are rendered by JavaScript, so a link such as /#projects needs a hand on arrival.
        const { hash } = window.location;
        const land = () => document.querySelector(hash)?.scrollIntoView({ behavior: 'instant' });
        if (hash) {
            land();
            // Web fonts change the text height above the section, so line it up once more when they arrive.
            requestAnimationFrame(() => void document.fonts.ready.then(land));
        }
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, []);

    return (
        <>
            <header
                className={`fixed inset-x-0 top-0 z-(--z-nav) border-b transition-colors duration-300 ${
                    scrolled ? 'border-line bg-bg/90 backdrop-blur-xl' : 'border-transparent'
                }`}
            >
                <div className="shell flex h-[68px] items-center gap-3">
                    <a href="#home" onClick={() => goTo('home')} className="mr-auto flex items-center gap-3 font-display text-lg font-semibold tracking-tight">
                        <Logo className="h-[27px] w-auto" />
                        <span className="whitespace-nowrap md:max-lg:sr-only">Nikunj Prajapati</span>
                    </a>
                    <nav aria-label="Main" className="hidden items-center md:flex">
                        {navItems.map(({ id, label }) => (
                            <a
                                key={id}
                                href={`#${id}`}
                                onClick={() => goTo(id)}
                                aria-current={active === id ? 'location' : undefined}
                                className={`relative px-2.5 py-2.5 text-[15px] transition-colors lg:px-3.5 ${active === id ? 'text-ink' : 'text-muted hover:text-ink'}`}
                            >
                                {label}
                                {active === id && (
                                    <m.span
                                        layoutId="nav-line"
                                        className="absolute inset-x-2.5 bottom-1 h-0.5 rounded-full bg-(image:--gradient) lg:inset-x-3.5"
                                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                    />
                                )}
                            </a>
                        ))}
                    </nav>
                    <a
                        href={RESUME_FILE}
                        download="Nikunj-Prajapati-Resume.pdf"
                        className="hidden min-h-11 items-center rounded-control border border-line px-4 text-[15px] font-medium transition-colors hover:border-accent sm:inline-flex"
                    >
                        Résumé
                    </a>
                    <ThemeSwitcher />
                </div>
            </header>

            <nav
                aria-label="Main"
                className="fixed inset-x-0 bottom-0 z-(--z-nav) flex border-t border-line bg-bg/90 px-1 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
            >
                {navItems.map(({ id, label, icon: Icon }) => (
                    <a
                        key={id}
                        href={`#${id}`}
                        onClick={() => goTo(id)}
                        aria-current={active === id ? 'location' : undefined}
                        className={`flex min-h-[54px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${active === id ? 'text-accent' : 'text-muted'}`}
                    >
                        <Icon size={19} aria-hidden />
                        {label === 'Experience' ? 'Work' : label}
                    </a>
                ))}
            </nav>
        </>
    );
}
