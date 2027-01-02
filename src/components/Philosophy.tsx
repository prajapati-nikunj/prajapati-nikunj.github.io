import AgentDemo from './AgentDemo';
import Principles from './Principles';
import ReleaseGates from './quality/ReleaseGates';

export default function Philosophy() {
    return (
        <section id="philosophy" aria-labelledby="philosophy-title" className="grid grid-cols-[minmax(0,1fr)] gap-[calc(var(--space-section)*0.8)] py-[calc(var(--space-section)/2)]">
            <Principles />
            <ReleaseGates />
            <AgentDemo />
        </section>
    );
}
