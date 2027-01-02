import { useState } from 'react';
import { useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { FaChessKing, FaChessKnight, FaChessPawn } from 'react-icons/fa6';
import card from '../../assets/tambola/card.webp';
import checkmate from '../../assets/tambola/checkmate.webp';
import home from '../../assets/tambola/home.webp';
import { useAutoplay } from '../../hooks/useAutoplay';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import PlayToggle from '../ui/PlayToggle';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [5, 4, 3, 2, 1];

/** Each photo is a move. The knight lands on a square where the photo has nothing to hide. */
const moves = [
    { label: 'Opening', text: 'Take your seat at a marble board.', description: 'The home screen: chess pieces on a numbered marble board, with a fallen king', src: home, piece: FaChessPawn, file: 4, row: 1 },
    { label: 'Middlegame', text: 'Mark each number the arbiter calls.', description: 'A game in play: the arbiter has called 61, and eight numbers are marked on the score card', src: card, piece: FaChessKnight, file: 2, row: 0 },
    { label: 'Checkmate', text: 'Mark all fifteen to win the match.', description: 'The winning screen: Checkmate, Full House, with confetti falling over the board', src: checkmate, piece: FaChessKing, file: 0, row: 1 },
];

const squareName = ({ file, row }: { file: number; row: number }) => `${FILES[file]}${RANKS[row]}`;

const squares = RANKS.flatMap((_, row) => FILES.map((_, file) => ({ file, row })));

/** The chess theme of my Tambola game, shown on a board whose squares turn over to the next photo. */
export default function Tambola() {
    const { ref, index, select, playing, toggle } = useAutoplay<HTMLElement>({ length: moves.length, interval: 5200 });
    const { x, y, handlers } = usePointerTilt();
    const rotateY = useTransform(x, (value) => value * 9);
    const rotateX = useTransform(y, (value) => value * -7 + 5);

    // Every square has two sides. A move puts the next photo on the hidden side, then turns the squares.
    const [board, setBoard] = useState({ shown: index, turns: 0, sides: [index, index] });
    if (board.shown !== index) {
        const turns = board.turns + 1;
        setBoard({ shown: index, turns, sides: board.sides.map((side, i) => (i === turns % 2 ? index : side)) });
    }
    const move = moves[index];

    return (
        <article
            ref={ref}
            {...handlers}
            className="relative isolate grid grid-cols-[minmax(0,1fr)] items-center gap-10 overflow-hidden rounded-[28px] bg-[linear-gradient(140deg,#123b31,#0a1614_58%,#060b0b)] px-5 py-8 text-[#f6f0e0] sm:px-10 sm:py-10 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-12 lg:px-12 lg:py-12"
        >
            <div aria-hidden className="absolute inset-0 -z-10 bg-[repeating-conic-gradient(#f6f0e0_0_25%,transparent_0_50%)] bg-size-[140px_140px] opacity-[0.035]" />

            <div className="perspective-[1500px] max-lg:order-2">
                <m.div role="img" aria-label={`Tambola, chess theme. ${move.description}`} style={{ rotateX, rotateY }} className="relative rounded-[10px] bg-[linear-gradient(150deg,#2b201a,#120d0b)] p-[3.4%] shadow-[0_2px_0_#4a382c_inset,0_40px_70px_-30px_#000] transform-3d">
                    <div className="relative grid aspect-8/5 grid-cols-8 bg-[#040807] transform-3d">
                        {squares.map(({ file, row }) => (
                            <span
                                key={`${file}${row}`}
                                className="relative transition-transform duration-700 ease-in-out transform-3d"
                                style={{
                                    transform: `rotateY(${board.turns * 180}deg)`,
                                    transitionDelay: `${260 + Math.hypot(file - move.file, row - move.row) * 85}ms`,
                                }}
                            >
                                {board.sides.map((photo, side) => (
                                    <span
                                        key={side}
                                        className={`absolute inset-0 bg-size-[800%_500%] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.4)] backface-hidden ${side ? 'rotate-y-180' : ''}`}
                                        style={{ backgroundImage: `url(${moves[photo].src})`, backgroundPosition: `${(file / 7) * 100}% ${(row / 4) * 100}%` }}
                                    />
                                ))}
                            </span>
                        ))}
                        <m.span
                            className="absolute grid h-1/5 w-1/8 place-items-center"
                            style={{ z: 30 }}
                            initial={false}
                            animate={{ left: `${move.file * 12.5}%`, top: `${move.row * 20}%` }}
                            transition={{ duration: 0.5, ease: 'easeInOut' }}
                        >
                            <m.span key={board.turns} className="grid place-items-center" initial={false} animate={board.turns ? { y: ['0%', '-55%', '0%'], scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.5 }}>
                                <FaChessKnight className="size-[clamp(1.25rem,4vw,3rem)] text-[#f6f0e0] drop-shadow-[0_6px_6px_#000]" />
                            </m.span>
                        </m.span>
                    </div>
                    <div className="absolute inset-x-[3.4%] bottom-0 grid h-[5%] grid-cols-8 place-items-center text-[clamp(8px,0.9vw,12px)] text-[#cdbf9f]">
                        {FILES.map((file) => <span key={file}>{file}</span>)}
                    </div>
                </m.div>
            </div>

            <div className="max-lg:contents">
                <div className="max-lg:order-1">
                    <h3 className="text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none tracking-tight">Tambola</h3>
                    <p className="mt-5 max-w-[42ch] text-lead text-[#d8dfd6]">My take on Housie, the classic number-calling party game. In its chess theme every number is a move, and a full house is checkmate.</p>
                    <p className="mt-3 text-[#d8dfd6]">React, TypeScript, three.js</p>
                </div>
                <div className="max-lg:order-3 lg:mt-8">
                    <ol className="border-t border-[#f6f0e0]/20">
                        {moves.map((item, i) => {
                            const Piece = item.piece;
                            return (
                                <li key={item.label} className="border-b border-[#f6f0e0]/20">
                                    <button
                                        type="button"
                                        aria-pressed={i === index}
                                        onClick={() => select(i)}
                                        className="grid min-h-16 w-full grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[#f6f0e0]/8 aria-pressed:bg-[#f6f0e0] aria-pressed:text-[#0a1614]"
                                    >
                                        <Piece aria-hidden className="text-xl" />
                                        <span>
                                            <span className="block font-semibold">{item.label}</span>
                                            <span className="block text-base opacity-85">{item.text}</span>
                                        </span>
                                        <span aria-hidden className="tabular-nums opacity-85">N{squareName(item)}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                    <PlayToggle playing={playing} onToggle={toggle} label="the Tambola photos" className="mt-5" />
                </div>
            </div>
        </article>
    );
}
