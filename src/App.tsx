import { lazy, Suspense } from 'react';
import { LazyMotion, MotionConfig, type FeatureBundle } from 'framer-motion';
import About from './components/About';
import Contact from './components/Contact';
import ErrorBoundary from './components/ErrorBoundary';
import Experience from './components/Experience';
import Footer from './components/Footer';
import GitHubActivity from './components/GitHubActivity';
import GoogleAnalytics from './components/GoogleAnalytics';
import Hero from './components/Hero';
import Interests from './components/interests/Interests';
import Navigation from './components/Navigation';
import Philosophy from './components/Philosophy';
import NxnTeaser from './components/projects/NxnTeaser';
import Projects from './components/projects/Projects';
import Skills from './components/Skills';
import { prefersReducedMotion } from './hooks/useCanvas';
import { FestivalProvider, useFestival } from './hooks/useFestival';
import { ThemeProvider } from './hooks/useTheme';

const FestivalSky = lazy(() => import('./components/festival/FestivalSky'));

/** People who prefer less motion get the greeting and the tune, without the moving sky. */
function Celebration() {
    const { festival } = useFestival();
    if (!festival || prefersReducedMotion()) return null;
    return <Suspense><FestivalSky key={festival.id} id={festival.id} /></Suspense>;
}

const motionFeatures = () =>
    import('./config/motionFeatures')
        .then((module): FeatureBundle => module.default)
        .catch(() => {
            // Without the animation code, show everything at once instead of leaving it faded out.
            document.documentElement.classList.add('no-motion');
            return new Promise<FeatureBundle>(() => {});
        });

export default function App() {
    return (
        <ErrorBoundary>
            <ThemeProvider>
                <FestivalProvider>
                    <LazyMotion features={motionFeatures} strict>
                        <MotionConfig reducedMotion="user">
                            <GoogleAnalytics />
                            <a href="#main" className="skip-link">Skip to content</a>
                            <div className="relative isolate overflow-x-clip">
                                <Navigation />
                                <main id="main">
                                    <Hero />
                                    <NxnTeaser />
                                    <About />
                                    <Interests />
                                    <Skills />
                                    <Experience />
                                    <Projects />
                                    <Philosophy />
                                    <GitHubActivity />
                                    <Contact />
                                </main>
                                <Footer />
                                <Celebration />
                            </div>
                        </MotionConfig>
                    </LazyMotion>
                </FestivalProvider>
            </ThemeProvider>
        </ErrorBoundary>
    );
}
