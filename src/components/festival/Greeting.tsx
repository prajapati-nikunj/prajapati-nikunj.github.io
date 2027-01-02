import { FaPlay } from 'react-icons/fa6';
import { useFestival } from '../../hooks/useFestival';
import SoundBars from './SoundBars';

/** The festival's greeting above the headline, with its tune one click away. */
export default function Greeting() {
    const { festival, sound, toggleSound } = useFestival();
    if (!festival) return null;
    const Icon = festival.icon;

    return (
        <p className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 font-medium">
            <Icon className="text-accent" aria-hidden />
            {festival.greeting(new Date())}
            <button type="button" onClick={toggleSound} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line-strong px-3.5 text-[15px] transition-colors hover:border-accent">
                {sound ? <SoundBars /> : <FaPlay className="text-xs text-accent" aria-hidden />}
                {sound ? 'Stop the tune' : 'Play the tune'}
            </button>
        </p>
    );
}
