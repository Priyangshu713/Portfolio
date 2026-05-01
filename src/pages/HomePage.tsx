import React, { memo, useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Research from '../components/Research';
import Blogs from '../components/Blogs';
import Testimonials from '../components/Testimonials';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import CustomCursor from '../components/CustomCursor';
import MusicButton, { AudioFrequencyData } from '../components/MusicButton';
import SectionDivider from '../components/SectionDivider';
import GlitchTransition from '../components/GlitchTransition';

import RecruiterSnapshot from '../components/RecruiterSnapshot';
import RecruiterGateOverlay from '../components/RecruiterGateOverlay';
import { RecruiterModeProvider, useRecruiterMode } from '../components/RecruiterModeContext';
import { useScrollAnimations } from '../hooks/useScrollAnimations';

// Memoize heavy sections to prevent re-renders on audio frequency updates
const MemoizedNavbar = memo(Navbar);
// Hero uses audioFrequency, so it must re-render. No memo needed (or wouldn't help much).
const MemoizedAbout = memo(About);
const MemoizedSkills = memo(Skills);
const MemoizedProjects = memo(Projects);
const MemoizedResearch = memo(Research);
const MemoizedBlogs = memo(Blogs);
const MemoizedTestimonials = memo(Testimonials);
const MemoizedContact = memo(Contact);
const MemoizedFooter = memo(Footer);


interface HomePageProps {
    isMusicPlaying: boolean;
    audioFrequency: AudioFrequencyData;
    setIsMusicPlaying: React.Dispatch<React.SetStateAction<boolean>>;
    setAudioFrequency: React.Dispatch<React.SetStateAction<AudioFrequencyData>>;
}

/** Inner component that can use the RecruiterMode context */
const HomePageContent: React.FC<HomePageProps> = ({
    isMusicPlaying,
    audioFrequency,
    setIsMusicPlaying,
    setAudioFrequency
}) => {
    // Use generic scroll animations hook (IntersectionObserver)
    // This replaces the expensive scroll event listener
    useScrollAnimations();

    const { isRecruiterMode } = useRecruiterMode();

    const [dividerStyle, setDividerStyle] = useState<string>('wave');
    const [showCursor, setShowCursor] = useState(true);

    useEffect(() => {
        const check = () => {
            const root = document.documentElement;
            setDividerStyle(root.dataset.dividerStyle || 'wave');
            setShowCursor(root.dataset.customCursor !== 'false');
        };
        check();
        const timer = setTimeout(check, 2000);
        return () => clearTimeout(timer);
    }, []);

    const dividerVariant = (v: string) => dividerStyle === 'none' ? null : dividerStyle as any || v;

    return (
        <>
            {showCursor && <CustomCursor />}
            <GlitchTransition />
            <MemoizedNavbar />
            <RecruiterGateOverlay />
            <AnimatePresence mode="wait">
                {isRecruiterMode ? (
                    <motion.div
                        key="recruiter"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <RecruiterSnapshot />
                    </motion.div>
                ) : (
                    <motion.main
                        key="full-portfolio"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Hero needs high-frequency updates, so we don't memoize it */}
                        <Hero isMusicPlaying={isMusicPlaying} audioFrequency={audioFrequency} />
                        {dividerStyle !== 'none' && <SectionDivider variant={dividerVariant('wave')} fromColor="#ffffff" toColor="#f9fafb" />}
                        <MemoizedAbout isMusicPlaying={isMusicPlaying} />
                        {dividerStyle !== 'none' && <SectionDivider variant={dividerVariant('curve')} fromColor="#f9fafb" toColor="#ffffff" />}
                        <MemoizedSkills isMusicPlaying={isMusicPlaying} />
                        {dividerStyle !== 'none' && <SectionDivider variant={dividerVariant('tilt')} fromColor="#f9fafb" toColor="#ffffff" />}
                        <MemoizedProjects isMusicPlaying={isMusicPlaying} />

                        <MemoizedResearch isMusicPlaying={isMusicPlaying} />
                        {dividerStyle !== 'none' && <SectionDivider variant={dividerVariant('curve')} fromColor="#f9fafb" toColor="#ffffff" />}
                        <MemoizedBlogs isMusicPlaying={isMusicPlaying} />
                        {dividerStyle !== 'none' && <SectionDivider variant={dividerVariant('wave')} fromColor="#ffffff" toColor="#f9fafb" />}
                        <MemoizedTestimonials isMusicPlaying={isMusicPlaying} />
                        {dividerStyle !== 'none' && <SectionDivider variant={dividerVariant('tilt')} fromColor="#f9fafb" toColor="#ffffff" flip />}
                        <MemoizedContact isMusicPlaying={isMusicPlaying} />
                    </motion.main>
                )}
            </AnimatePresence>
            <MemoizedFooter />
            {!isRecruiterMode && (
                <MusicButton
                    onMusicStateChange={setIsMusicPlaying}
                    onFrequencyUpdate={setAudioFrequency}
                />
            )}
        </>
    );
};

/** Wrapper that provides the RecruiterMode context */
const HomePage: React.FC<HomePageProps> = (props) => {
    return (
        <RecruiterModeProvider>
            <HomePageContent {...props} />
        </RecruiterModeProvider>
    );
};

export default HomePage;
