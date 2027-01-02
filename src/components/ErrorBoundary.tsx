import { Component, type ReactNode } from 'react';
import { personalInfo } from '../data/portfolio';

/** If something fails while rendering, visitors still get a way to reach Nikunj. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <main className="shell grid min-h-svh content-center gap-5">
                <h1 className="text-section">This page didn’t load properly.</h1>
                <p className="max-w-[48ch] text-muted">Reloading usually fixes it. You can also reach me directly.</p>
                <p className="flex flex-wrap gap-6 font-medium text-accent">
                    <button type="button" onClick={() => window.location.reload()} className="min-h-11 underline">Reload the page</button>
                    <a href={`mailto:${personalInfo.email}`} className="inline-flex min-h-11 items-center underline">Email me</a>
                </p>
            </main>
        );
    }
}
