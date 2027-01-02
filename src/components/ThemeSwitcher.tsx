import { FaCheck, FaPalette } from 'react-icons/fa6';
import { palettes } from '../config/palettes';
import { useTheme } from '../hooks/useTheme';

/** Uses the browser's own popover, so Escape and clicking outside close it. */
export default function ThemeSwitcher() {
    const { palette, setPalette } = useTheme();

    return (
        <>
            <button
                type="button"
                popoverTarget="palettes"
                aria-label="Change colour theme"
                className="grid size-11 place-items-center rounded-control border border-line text-ink transition-colors hover:border-accent"
            >
                <FaPalette aria-hidden />
            </button>
            <div
                id="palettes"
                popover="auto"
                className="fixed inset-auto top-[76px] right-[max(1rem,calc(50vw-600px))] m-0 w-[272px] rounded-panel border border-line bg-surface p-2 text-ink shadow-lift"
            >
                <p className="px-3 pt-2 pb-1.5 text-sm text-muted">Colour theme</p>
                {palettes.map(({ id, name }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={id === palette.id}
                        onClick={() => setPalette(id)}
                        className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-base transition-colors hover:bg-raised"
                    >
                        {/* The attribute scopes that palette's tokens to its own swatch. */}
                        <span data-palette={id} className="size-6 rounded-full border-4 border-(--bg) bg-(image:--gradient) shadow-[0_0_0_1px_var(--line-strong)]" />
                        {name}
                        {id === palette.id && <FaCheck className="ml-auto text-accent" aria-hidden />}
                    </button>
                ))}
            </div>
        </>
    );
}
