import type { FestivalId } from '../config/festivals';

/**
 * All sound on the site, made in the browser with Web Audio, so there are no files to load.
 * Nothing plays until someone switches sound on.
 */

type Voice = 'bell' | 'santoor';

interface Tune {
    /** Steps per second. */
    pace: number;
    voice: Voice;
    /** One word per step: a note, or a dot to let the last one ring. */
    melody: string;
    /** One note at the start of every bar. */
    bass: string;
    bar: number;
    /** One letter per step: D is a deep drum, t a high one, x two sticks. */
    drums?: string;
}

const tunes: Record<FestivalId, Tune> = {
    // Jingle Bells, James Lord Pierpont, 1857
    christmas: {
        pace: 5.6, voice: 'bell', bar: 8, bass: 'C3 C3 C3 C3 F3 C3 D3 G3 C3 C3 C3 C3 F3 C3 G3 C3',
        melody: `E5 . E5 . E5 . . . E5 . E5 . E5 . . . E5 . G5 . C5 . . D5 E5 . . . . . . .
            F5 . F5 . F5 . . F5 F5 . E5 . E5 . E5 E5 E5 . D5 . D5 . E5 . D5 . . . G5 . . .
            E5 . E5 . E5 . . . E5 . E5 . E5 . . . E5 . G5 . C5 . . D5 E5 . . . . . . .
            F5 . F5 . F5 . . F5 F5 . E5 . E5 . E5 E5 G5 . G5 . F5 . D5 . C5 . . . . . . .`,
    },
    // Auld Lang Syne, a traditional Scottish melody
    newyear: {
        pace: 3.6, voice: 'bell', bar: 8, bass: 'C3 F3 C3 F3 A#2 F3 C3 D3 F3 F3 C3 F3 A#2 F3 C3 D3 F3',
        melody: `. . . . . . C5 . F5 . . F5 F5 . A5 . G5 . . F5 G5 . A5 . F5 . . F5 A5 . C6 . D6 . . . . . D6 .
            C6 . . A5 A5 . F5 . G5 . . F5 G5 . A5 . F5 . . D5 D5 . C5 . F5 . . . . . D6 .
            C6 . . A5 A5 . F5 . G5 . . F5 G5 . D6 . C6 . . A5 A5 . C6 . D6 . . . . . D6 .
            C6 . . A5 A5 . F5 . G5 . . F5 G5 . A5 . F5 . . D5 D5 . C5 . F5 . . . . . . .`,
    },
    // The four below are written for this site, on Indian scales.
    uttarayan: {
        pace: 6.4, voice: 'santoor', bar: 8, bass: 'D3 A2 D3 A2 G2 D3 A2 D3', drums: 'D.tDt.t.',
        melody: `D5 . E5 F#5 A5 . F#5 . E5 . F#5 E5 D5 . B4 . D5 . E5 F#5 A5 . B5 . A5 . F#5 E5 D5 . . .
            B5 . B5 A5 B5 . D6 . A5 . A5 F#5 A5 . . . E5 F#5 A5 F#5 E5 . D5 . E5 . D5 B4 D5 . . .`,
    },
    holi: {
        pace: 6.8, voice: 'santoor', bar: 8, bass: 'C3 C3 G2 C3 F2 C3 G2 C3', drums: 'D.tDD.tt',
        melody: `G5 . G5 A5 G5 . E5 . D5 . E5 G5 E5 . . . G5 . A5 C6 A5 . G5 . E5 G5 E5 D5 C5 . . .
            C6 . C6 A5 C6 . A5 G5 A5 . G5 E5 G5 . . . E5 . G5 A5 G5 E5 D5 . E5 . D5 . C5 . . .`,
    },
    navratri: {
        pace: 5.8, voice: 'santoor', bar: 6, bass: 'D3 D3 C3 D3 G2 A2 C3 D3', drums: 'Dxtxtx',
        melody: `D5 . F5 G5 . A5 G5 . F5 D5 . . C5 . D5 F5 . G5 F5 . D5 D5 . .
            A5 . A5 C6 . A5 G5 . A5 G5 . F5 F5 G5 F5 D5 . C5 D5 . . D5 . .`,
    },
    diwali: {
        pace: 4.6, voice: 'santoor', bar: 8, bass: 'C3 G2 A2 G2 C3 D3 G2 C3', drums: 'D...t.t.',
        melody: `E5 . G5 . A5 . B5 . C6 . B5 A5 G5 . . . A5 . G5 F#5 E5 . G5 . D5 . . . . . . .
            E5 . F#5 G5 B5 . A5 . G5 . F#5 E5 D5 . E5 . B4 . D5 E5 F#5 E5 D5 . C5 . . . . . . .`,
    },
};

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const pitch = (note: string) => 440 * 2 ** ((NOTES.indexOf(note.slice(0, -1)) - 9) / 12 + Number(note.slice(-1)) - 4);

/** The instruments, on any audio context, so that a tune can also be checked without speakers. */
export function makeBand(context: BaseAudioContext) {
    const out = context.createDynamicsCompressor();
    const level = context.createGain();
    level.gain.value = 0.5;
    out.connect(level).connect(context.destination);

    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    // A small room, made from fading noise
    const room = context.createConvolver();
    const echo = context.createBuffer(2, context.sampleRate * 1.8, context.sampleRate);
    for (const side of [0, 1]) {
        const data = echo.getChannelData(side);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
    }
    room.buffer = echo;
    const wet = context.createGain();
    wet.gain.value = 0.22;
    room.connect(wet).connect(out);

    const fade = (at: number, loud: number, length: number) => {
        const gain = context.createGain();
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(loud, at + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        gain.connect(out);
        gain.connect(room);
        return gain;
    };
    const tone = (frequency: number, at: number, loud: number, length: number, type: OscillatorType = 'sine', to = frequency) => {
        const source = context.createOscillator();
        source.type = type;
        source.frequency.setValueAtTime(frequency, at);
        if (to !== frequency) source.frequency.exponentialRampToValueAtTime(to, at + length * 0.6);
        source.connect(fade(at, loud, length));
        source.start(at);
        source.stop(at + length + 0.05);
    };
    const hiss = (at: number, loud: number, length: number, from: number, to = from, width = 1) => {
        const source = context.createBufferSource();
        source.buffer = noise;
        const filter = context.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = width;
        filter.frequency.setValueAtTime(from, at);
        filter.frequency.exponentialRampToValueAtTime(to, at + length);
        source.connect(filter).connect(fade(at, loud, length));
        source.start(at, Math.random());
        source.stop(at + length + 0.05);
    };

    const band = {
        bell: (frequency: number, at: number, loud = 0.16) => {
            tone(frequency, at, loud, 1.5);
            tone(frequency * 2.76, at, loud * 0.28, 0.7);
            tone(frequency * 5.4, at, loud * 0.12, 0.3);
        },
        santoor: (frequency: number, at: number, loud = 0.13) => {
            tone(frequency, at, loud, 1.1, 'triangle');
            tone(frequency * 1.004, at, loud * 0.6, 0.9, 'triangle');
            tone(frequency * 2, at + 0.004, loud * 0.35, 0.5);
            tone(frequency * 3.01, at, loud * 0.14, 0.18);
        },
        bass: (frequency: number, at: number) => tone(frequency, at, 0.16, 1.3, 'triangle'),
        deep: (at: number) => {
            tone(150, at, 0.42, 0.34, 'sine', 58);
            hiss(at, 0.06, 0.05, 900);
        },
        high: (at: number) => {
            tone(420, at, 0.13, 0.12, 'sine', 310);
            hiss(at, 0.12, 0.06, 2600);
        },
        sticks: (at: number) => {
            tone(1750, at, 0.09, 0.05);
            tone(2330, at + 0.008, 0.07, 0.045);
        },
        /** Glass touched by something small. Harder hits are brighter. */
        clink: (at: number, force: number, size: number) => {
            const base = 1500 + 900 / size;
            tone(base, at, 0.05 + force * 0.13, 0.35);
            tone(base * 1.62, at, 0.02 + force * 0.09, 0.22);
            tone(base * 2.71, at, force * 0.05, 0.12);
        },
        whoosh: (at: number) => {
            hiss(at, 0.09, 1.5, 180, 1300, 1.4);
            hiss(at + 0.7, 0.05, 1.3, 1400, 240, 1.2);
        },
        crackle: (at: number) => {
            tone(120, at, 0.16, 0.4, 'sine', 45);
            hiss(at, 0.1, 0.7, 2400, 500, 0.7);
            for (let i = 0; i < 9; i++) hiss(at + 0.12 + Math.random() * 0.7, 0.05, 0.03, 3000 + Math.random() * 3000);
        },
        puff: (at: number) => hiss(at, 0.12, 0.35, 700, 200, 0.6),
        play: (tune: Tune, step: number, at: number) => {
            const notes = melodies.get(tune) ?? tune.melody.trim().split(/\s+/);
            melodies.set(tune, notes);
            const now = step % notes.length;
            if (notes[now] !== '.') band[tune.voice](pitch(notes[now]), at);
            const bass = tune.bass.split(' ');
            if (now % tune.bar === 0) band.bass(pitch(bass[(now / tune.bar) % bass.length]), at);
            const drum = tune.drums?.[now % tune.bar];
            if (drum === 'D') band.deep(at);
            if (drum === 't') band.high(at);
            if (drum === 'x') band.sticks(at);
        },
        tunes,
    };
    return band;
}
const melodies = new Map<Tune, string[]>();

type Band = ReturnType<typeof makeBand>;
let context: AudioContext | null = null;
let band: Band | null = null;
let on = false;
let timer = 0;
let playing: FestivalId | null = null;

/** Call this from a click: browsers only allow sound after one. */
export function setSound(next: boolean) {
    on = next;
    if (on && !context) {
        context = new AudioContext();
        band = makeBand(context);
        document.addEventListener('visibilitychange', () => void (document.hidden || !on ? context?.suspend() : context?.resume()));
    }
    void (on ? context?.resume() : context?.suspend());
}

/** Plays a festival's tune in a loop, or stops it. */
export function setTune(festival: FestivalId | null) {
    if (festival === playing) return;
    playing = festival;
    window.clearInterval(timer);
    if (!festival || !context || !band) return;
    const [ctx, players, tune] = [context, band, tunes[festival]];
    let step = 0;
    let next = ctx.currentTime + 0.15;
    // Notes are booked a little ahead, so a busy page never makes the rhythm stumble.
    timer = window.setInterval(() => {
        while (next < ctx.currentTime + 0.3) {
            players.play(tune, step, next);
            step += 1;
            next += 1 / tune.pace;
        }
    }, 80);
}

type Effect = 'whoosh' | 'crackle' | 'puff' | 'sticks';

/** A short sound. Does nothing while sound is off. */
export function playEffect(effect: Effect) {
    if (on && context && band) band[effect](context.currentTime + 0.01);
}
export function playClink(force: number, size: number) {
    if (on && context && band) band.clink(context.currentTime, force, size);
}
/** One note per field of the skills galaxy, climbing a five-note scale. */
export function playPlanet(index: number) {
    if (!on || !context || !band) return;
    const at = context.currentTime + 1.5;
    const step = [0, 2, 4, 7, 9][index % 5] + 12 * Math.floor(index / 5);
    [0, 7, 12].forEach((above, i) => band!.bell(261.6 * 2 ** ((step + above) / 12), at + i * 0.09, 0.08));
}
