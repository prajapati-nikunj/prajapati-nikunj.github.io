import type { CSSProperties, ReactNode } from 'react';
import type { IconType } from 'react-icons';
import {
    FaBagShopping, FaBasketShopping, FaBell, FaBolt, FaBookOpen, FaBowlFood, FaBriefcase, FaBuilding, FaCamera, FaCheck, FaComment, FaFaceSmile, FaFilm, FaGamepad, FaGraduationCap,
    FaHeart, FaHeartPulse, FaHouse, FaLocationDot, FaLock, FaMugHot, FaPizzaSlice, FaPlay, FaScrewdriverWrench, FaShieldHalved, FaShirt, FaSun, FaTowerCell, FaTruckFast, FaUser, FaUsers, FaUtensils,
} from 'react-icons/fa6';
import './scenes.css';

/** Seconds before a part moves. */
const after = (seconds: number, more: Record<string, string | number> = {}) => ({ '--d': `${seconds}s`, ...more }) as CSSProperties;

/** Shows one thing, then the other. */
function Swap({ from, to, at }: { from: ReactNode; to: ReactNode; at: number }) {
    return <span className="sc-swap" style={after(at)}><span>{from}</span><span>{to}</span></span>;
}

function Tick({ at }: { at: number }) {
    return <span className="sc-tick sc-pop" style={after(at)}><FaCheck /></span>;
}

interface RowProps {
    icon: IconType;
    title: string;
    note: ReactNode;
    at?: number;
    end?: ReactNode;
}

function Row({ icon: Icon, title, note, at = 0.2, end }: RowProps) {
    return (
        <div className="sc-row sc-up" style={after(at)}>
            <span className="sc-icon"><Icon /></span>
            <span className="sc-grow"><b>{title}</b><small>{note}</small></span>
            {end}
        </div>
    );
}

const enterprise = (
    <>
        <Row icon={FaScrewdriverWrench} title="Pump check" note="Site 4" at={0.15} end={<Tick at={1.7} />} />
        <Row icon={FaBolt} title="Power board" note="Site 9" at={0.27} end={<Tick at={2.05} />} />
        <Row icon={FaBuilding} title="Roof inspection" note="Site 12" at={0.39} end={<Tick at={2.4} />} />
        <Row icon={FaShieldHalved} title="Fire doors" note="Site 15" at={0.51} end={<Tick at={2.75} />} />
        <div className="sc-foot"><Swap at={1.4} from="No signal. Saved on this phone." to="Back online. All sent." /></div>
    </>
);

const insurance = (
    <>
        <svg viewBox="0 0 260 150" className="sc-art">
            <path className="sc-line sc-draw" pathLength="1" d="M18 104V84q2-11 24-15l34-26q8-6 20-6h62q12 0 21 9l26 24 32 6q15 3 15 17v11z" />
            <circle className="sc-line" cx="70" cy="106" r="18" />
            <circle className="sc-line" cx="198" cy="106" r="18" />
            <g className="sc-pop" style={after(0.9)}><path className="sc-alert" d="m118 78 10-7 4 8 11-2-5 10 7 8-12 0-7 6-3-9-9-3z" /></g>
            <path className="sc-accent-line sc-draw" style={after(1.2)} pathLength="1" d="M102 76V62h14M146 62h14v14M160 94v14h-14M116 108h-14V94" />
            <path className="sc-accent-line sc-draw" style={after(1.7)} pathLength="1" d="M102 24h58M102 18v12M160 18v12" />
            <text className="sc-fade" style={after(2)} x="131" y="13">42 cm</text>
        </svg>
        <Row icon={FaShieldHalved} title="Damage report" note={<Swap at={2.5} from="Measuring in 3D" to="Drafted, ready to review" />} at={0.3} end={<Tick at={2.6} />} />
        <Row icon={FaCamera} title="Photos" note="Four angles, taken on site" at={0.42} end={<Tick at={1.1} />} />
        <div className="sc-foot">You check it before it goes.</div>
    </>
);

const health = (
    <>
        <div className="sc-centre">
            <svg viewBox="0 0 120 120" className="sc-dial">
                <circle className="sc-track" cx="60" cy="60" r="50" />
                <circle className="sc-fill-ring" style={after(0.3, { '--to': 0.14 })} cx="60" cy="60" r="50" pathLength="1" />
                <path className="sc-heart" d="M60 84C38 68 34 58 34 50a13 13 0 0 1 26-4 13 13 0 0 1 26 4c0 8-4 18-26 34z" />
            </svg>
        </div>
        <svg viewBox="0 0 260 60" className="sc-art">
            <path className="sc-accent-line sc-draw" style={after(0.4, { '--s': '2.6s' })} pathLength="1" d="M4 32h40l8-12 9 24 9-36 10 44 8-20h36l8-12 9 24 9-36 10 44 8-20h72" />
        </svg>
        <Row icon={FaHeartPulse} title="Resting well" note="Steady for the last ten minutes" at={0.4} />
    </>
);

const education = (
    <>
        <div className="sc-bar"><i style={after(0.4, { '--to': 0.7 })} /></div>
        <b className="sc-title">Which of these is prime?</b>
        {['9', '13', '15', '21'].map((answer, i) => (
            <div key={answer} className="sc-row sc-up" style={after(0.2 + i * 0.12)}>
                <b className="sc-grow">{answer}</b>
                {answer === '13' && <Tick at={1.7} />}
                {answer === '13' && <span className="sc-choose" style={after(1.4)} />}
            </div>
        ))}
        <div className="sc-foot"><Swap at={2.3} from="Lesson 4, question 3" to="Saved on every device" /></div>
    </>
);

const entertainment = (
    <>
        <div className="sc-poster">
            <span className="sc-moon" />
            <svg viewBox="0 0 260 130" preserveAspectRatio="none"><path className="sc-hill-far" d="m0 100 50-44 44 34 52-52 60 58 54-34v68H0z" /><path className="sc-hill" d="m0 118 62-34 60 28 66-38 72 36v20H0z" /></svg>
            <span className="sc-play sc-press" style={after(0.8)}><FaPlay /></span>
        </div>
        <div className="sc-bar"><i style={after(1.1, { '--to': 0.62, '--s': '3.6s' })} /></div>
        <Row icon={FaFilm} title="The Long Night" note={<Swap at={2.6} from="Wi-Fi" to="Mobile data, still playing" />} at={0.3} end={<span className="sc-eq">{[0, 1, 2, 3].map((i) => <i key={i} style={after(i * -0.21)} />)}</span>} />
    </>
);

const lifestyle = (
    <>
        <b className="sc-title">Four calm weeks</b>
        <div className="sc-days">{Array.from({ length: 28 }, (_, i) => <i key={i} className={i % 9 === 5 ? '' : 'on'} style={after(0.25 + i * 0.06)} />)}</div>
        <Row icon={FaMugHot} title="Tea before screens" note="Your choice for the morning" at={0.4} end={<Tick at={2.2} />} />
        <div className="sc-foot">No reminder needed today.</div>
    </>
);

const dating = (
    <>
        <div className="sc-deck">
            <div className="sc-person"><span><FaUser /></span><b>Sam, 31</b><small>About 5 km away</small></div>
            <div className="sc-person sc-swipe" style={after(1.3)}><span><FaFaceSmile /></span><b>Alex, 29 <i className="sc-verified"><FaCheck /></i></b><small>About 3 km away</small></div>
            <span className="sc-burst sc-pop" style={after(2)}><FaHeart /></span>
        </div>
        <Row icon={FaShieldHalved} title="You are in control" note="Block and report, one tap away" at={0.4} />
    </>
);

const social = (
    <div className="sc-window">
        <div className="sc-feed">
            {['Mina', 'Theo', 'Ari', 'Noor'].map((name, i) => (
                <div key={name} className="sc-post">
                    <span className="sc-icon"><FaUser /></span><b>{name}</b>
                    <div className="sc-photo" style={{ '--hue': i } as CSSProperties} />
                    <div className="sc-actions"><FaHeart className={i === 2 ? 'sc-like' : ''} /><FaComment /></div>
                </div>
            ))}
        </div>
    </div>
);

const gaming = (
    <>
        <div className="sc-score"><span>Level 3</span><Swap at={2.4} from="200" to="350" /></div>
        <div className="sc-game">
            <span className="sc-cloud" /><span className="sc-cloud" />
            <span className="sc-hero"><i /><i /></span>
            <div className="sc-world">{Array.from({ length: 6 }, (_, i) => <span key={i} style={{ left: `${i * 9.6 + 9}em` }}><i /><b /></span>)}</div>
        </div>
        <Row icon={FaGamepad} title="Personal best" note="Checked on the server, so it counts" at={0.4} end={<Tick at={2.6} />} />
    </>
);

const MODULES = '1111111010111110000010001010000011011101011010111010000010111000001111111010101111000000001100000001101011010110100100101010110101001001101110100101000001011010000011011101001110110';
const utilities = (
    <>
        <div className="sc-qr">
            <svg viewBox="0 0 13 13">{Array.from({ length: 169 }, (_, i) => MODULES[i] === '1' && <rect key={i} x={i % 13} y={Math.floor(i / 13)} width="1.02" height="1.02" />)}</svg>
            <span className="sc-beam" />
        </div>
        <Row icon={FaScrewdriverWrench} title="Scanner" note={<Swap at={1.9} from="Hold the code in view" to="Link found. Open it?" />} at={0.2} end={<Tick at={2} />} />
        <div className="sc-foot">No account. No waiting.</div>
    </>
);

const personal = (
    <>
        <div className="sc-notes">
            <div className="sc-secret" style={after(1.6)}>
                {[['A letter to Mum', 'Start with the garden'], ['Plans for spring', 'Train tickets, then the hills'], ['Book list', 'Two finished, four to go'], ['Recipes', 'The soup from Sunday']].map(([title, note]) => (
                    <div key={title} className="sc-row"><span className="sc-grow"><b>{title}</b><small>{note}</small></span></div>
                ))}
            </div>
            <span className="sc-lock" style={after(1.4)}><FaLock /></span>
        </div>
        <div className="sc-foot">Unlocked by you, stored on this phone.</div>
    </>
);

const commerce = (
    <>
        <div className="sc-product"><FaShirt /><span className="sc-fly" style={after(1)}><FaShirt /></span><span className="sc-basket"><FaBasketShopping /><b className="sc-pop" style={after(1.8)}>1</b></span></div>
        <div className="sc-pair"><b className="sc-title">Linen shirt</b><b>€48</b></div>
        <div className="sc-button sc-press" style={after(2.2)}><Swap at={2.5} from="Pay now" to="Paid, once" /></div>
        <div className="sc-foot">Tap twice, pay once.</div>
    </>
);

const delivery = (
    <>
        <div className="sc-map">
            <div className="sc-streets">
                <svg viewBox="0 0 260 190">
                    <path className="sc-road" d="M-200-16h700M-200 60h700M-200 136h700M-200 212h700M62-200v600M186-200v600M-160 400 260-208" />
                    <path className="sc-route sc-draw" style={after(0.3, { '--s': '1.2s' })} pathLength="1" d="M28 136h34V60h124v76h38" />
                </svg>
                <span className="sc-courier" style={after(0.9)}><FaTruckFast /></span>
                <span className="sc-pin"><FaLocationDot /></span>
            </div>
        </div>
        <Row icon={FaTruckFast} title="On the way" note={<Swap at={3.5} from="Position from 4 seconds ago" to="At your door" />} at={0.3} />
    </>
);

const food = (
    <>
        <Row icon={FaPizzaSlice} title="Margherita" note="€11" at={0.15} end={<Tick at={1.3} />} />
        <Row icon={FaBowlFood} title="Noodle bowl" note={<Swap at={1} from="€12, two left" to="Sold out just now" />} at={0.27} />
        <Row icon={FaUtensils} title="Garden salad" note="€9" at={0.39} end={<Tick at={1.7} />} />
        <Row icon={FaMugHot} title="Mint tea" note="€3" at={0.51} />
        <div className="sc-stages">{['Placed', 'Cooking', 'Ready'].map((stage, i) => <span key={stage}><i style={after(2 + i * 0.5)} />{stage}</span>)}</div>
    </>
);

const telecom = (
    <>
        <div className="sc-centre">
            <svg viewBox="0 0 120 120" className="sc-dial">
                <circle className="sc-track" cx="60" cy="60" r="50" />
                <circle className="sc-fill-ring" style={after(0.3, { '--to': 0.4 })} cx="60" cy="60" r="50" pathLength="1" />
                <text x="60" y="56" className="sc-big">6 GB</text><text x="60" y="76" className="sc-small">of 10 GB</text>
            </svg>
            <span className="sc-signal">{[1, 2, 3, 4, 5].map((bar) => <i key={bar} style={after(0.4 + bar * 0.16, { height: `${bar * 1.1}em` })} />)}</span>
        </div>
        <Row icon={FaTowerCell} title="Balance" note={<Swap at={1.8} from="Checking with the network" to="Up to date" />} at={0.4} end={<Tick at={2} />} />
    </>
);

const estate = (
    <>
        <svg viewBox="0 0 260 150" className="sc-art">
            <path className="sc-road" d="M0 138h260" />
            <g className="sc-rise" style={after(0.2)}><rect className="sc-shade" x="28" y="52" width="48" height="86" rx="4" /></g>
            <g className="sc-rise" style={after(0.35)}><rect className="sc-shade" x="188" y="34" width="46" height="104" rx="4" /></g>
            <g className="sc-rise" style={after(0.55)}><rect className="sc-solid" x="90" y="78" width="84" height="60" rx="4" /></g>
            <g className="sc-rise" style={after(0.8)}><path className="sc-accent-fill" d="m80 80 52-40 52 40z" /></g>
            {[102, 146].map((x, i) => <rect key={x} className="sc-light sc-fade" style={after(1.5 + i * 0.25)} x={x} y="90" width="17" height="17" rx="2" />)}
            <rect className="sc-light sc-fade" style={after(2)} x="124" y="110" width="17" height="28" rx="2" />
        </svg>
        <Row icon={FaHouse} title="Three rooms, small garden" note="Photos sharpen as they load" at={0.4} />
        <div className="sc-button sc-up" style={after(1)}><Swap at={2.4} from="Book a visit" to="Saturday, 11:00" /></div>
    </>
);

const energy = (
    <>
        <svg viewBox="0 0 260 150" className="sc-art">
            <g className="sc-sun"><circle className="sc-light" cx="46" cy="38" r="15" />{[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => <path key={turn} className="sc-ray" d="M46 14v-8" transform={`rotate(${turn} 46 38)`} />)}</g>
            <g><path className="sc-solid" d="m84 108 18-40h66l-18 40z" /><path className="sc-grid" d="m106 108 18-40m4 40 18-40M93 88h66" /></g>
            <path className="sc-accent-fill" d="m198 82 27-22 27 22v36h-54z" />
            <rect className="sc-light" x="218" y="96" width="14" height="22" rx="2" />
            <path className="sc-flow" d="M60 52 100 78M156 98h40" />
        </svg>
        <div className="sc-chart">{[0.35, 0.5, 0.46, 0.68, 0.82, 1].map((height, i) => <i key={i} style={after(0.5 + i * 0.12, { height: `${height * 4.6}em` })} />)}</div>
        <Row icon={FaSun} title="Saved so far" note="In plain money, month by month" at={0.4} />
    </>
);

export interface IndustryScene {
    icon: IconType;
    /** The title bar of the little app. */
    title: string;
    /** For people who cannot see it. */
    label: string;
    view: ReactNode;
}

/** One small working day in an app for each industry. Names match src/data/portfolio.ts. */
export const scenes: Record<string, IndustryScene> = {
    Enterprise: { icon: FaBriefcase, title: 'Today’s jobs', label: 'jobs saved offline, then sent when the signal returns', view: enterprise },
    Insurance: { icon: FaShieldHalved, title: 'New claim', label: 'a dent on a car being measured and written up', view: insurance },
    'Health and fitness': { icon: FaHeartPulse, title: 'Your heart', label: 'a beating heart and a live pulse line', view: health },
    Education: { icon: FaGraduationCap, title: 'Numbers', label: 'a quiz question answered correctly', view: education },
    Entertainment: { icon: FaFilm, title: 'Tonight', label: 'a film that keeps playing when the network changes', view: entertainment },
    Lifestyle: { icon: FaBookOpen, title: 'Mornings', label: 'four weeks of a habit filling in', view: lifestyle },
    Dating: { icon: FaHeart, title: 'People nearby', label: 'a verified profile, a swipe and a match', view: dating },
    Social: { icon: FaUsers, title: 'Following', label: 'a feed that scrolls smoothly', view: social },
    Gaming: { icon: FaGamepad, title: 'Block Runner', label: 'a small character jumping over blocks', view: gaming },
    Utilities: { icon: FaScrewdriverWrench, title: 'Scan', label: 'a code being scanned', view: utilities },
    Personal: { icon: FaUser, title: 'My notes', label: 'private notes unlocking', view: personal },
    'E-commerce': { icon: FaBagShopping, title: 'Shop', label: 'a shirt going into the basket and paid for once', view: commerce },
    Delivery: { icon: FaTruckFast, title: 'Order 2041', label: 'a courier following a route on a map', view: delivery },
    Food: { icon: FaUtensils, title: 'Menu', label: 'an order moving from placed to ready', view: food },
    Telecom: { icon: FaTowerCell, title: 'My plan', label: 'data use and signal strength', view: telecom },
    'Real estate': { icon: FaBuilding, title: 'New homes', label: 'a house going up and a visit being booked', view: estate },
    Energy: { icon: FaBolt, title: 'My roof', label: 'sunlight becoming power and savings', view: energy },
};

export function SceneCard({ name }: { name: string }) {
    const { icon: Icon, title, view } = scenes[name];
    return (
        <div className="sc">
            <div className="sc-top"><span className="sc-icon"><Icon /></span><b>{title}</b><FaBell /></div>
            {view}
        </div>
    );
}
