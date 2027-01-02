import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { festivalOn, festivals, type Festival } from '../config/festivals';
import { setSound, setTune } from '../lib/sound';

interface FestivalValue {
    /** The festival celebrated today, if there is one. */
    festival: Festival | null;
    sound: boolean;
    toggleSound: () => void;
}

const FestivalContext = createContext<FestivalValue>({ festival: null, sound: false, toggleSound: () => {} });

/** Today's festival. To see another one on any day, add it to the address: /?festival=diwali */
function currentFestival() {
    const asked = new URLSearchParams(window.location.search).get('festival');
    return festivals.find(({ id }) => id === asked) ?? festivalOn(new Date());
}

export function FestivalProvider({ children }: { children: ReactNode }) {
    const [festival] = useState(currentFestival);
    // Never saved: every visit starts silent.
    const [sound, setOn] = useState(false);

    const toggleSound = useCallback(() => {
        setSound(!sound);
        setOn(!sound);
    }, [sound]);

    useEffect(() => setTune(sound && festival ? festival.id : null), [sound, festival]);

    const value = useMemo(() => ({ festival, sound, toggleSound }), [festival, sound, toggleSound]);
    return <FestivalContext value={value}>{children}</FestivalContext>;
}

export const useFestival = () => useContext(FestivalContext);
