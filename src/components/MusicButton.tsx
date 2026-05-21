import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { supabase } from '../lib/supabaseClient';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';
import { audioFrequencyDispatcher } from '../utils/audioDispatcher';
import { useLocation } from 'react-router-dom';

export interface AudioFrequencyData {
    bass: number;      // 0-1, low frequency intensity
    mid: number;       // 0-1, mid frequency intensity  
    high: number;      // 0-1, high frequency intensity
    average: number;   // 0-1, overall intensity
}

interface MusicButtonProps {
    onMusicStateChange?: (isPlaying: boolean) => void;
    onFrequencyUpdate?: (data: AudioFrequencyData) => void;
}

const MusicButton: React.FC<MusicButtonProps> = ({ onMusicStateChange, onFrequencyUpdate }) => {
    const mobilePerf = useMobileOptimizations();
    const location = useLocation();
    const [isPlaying, setIsPlaying] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isSnapping, setIsSnapping] = useState(false);
    const [snapTimestamp, setSnapTimestamp] = useState(0);
    const [scrollPosition, setScrollPosition] = useState<'hero' | 'scrolling' | 'bottom'>(() => {
        return window.location.pathname === '/' ? 'hero' : 'bottom';
    });
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const fadeIntervalRef = useRef<number | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const targetVolume = 0.5;
    const fadeDuration = 1000;

    const { scrollY } = useScroll();

    const [isUserScrolling, setIsUserScrolling] = useState(false);
    const scrollTimeoutRef = useRef<number | null>(null);

    // Sync scrollPosition when navigating to/from Home
    useEffect(() => {
        if (location.pathname !== '/') {
            setScrollPosition('bottom');
        } else {
            const latest = scrollY.get();
            const heroHeight = window.innerHeight * 0.8;
            if (latest < 100) {
                setScrollPosition('hero');
            } else if (latest < heroHeight) {
                setScrollPosition('scrolling');
            } else {
                setScrollPosition('bottom');
            }
        }
    }, [location.pathname, scrollY]);

    // Track scroll position to determine button placement & visibility
    useMotionValueEvent(scrollY, "change", (latest) => {
        if (location.pathname !== '/') {
            setScrollPosition('bottom');
            return;
        }

        const heroHeight = window.innerHeight * 0.8; // 80% of viewport height

        // Detect active scrolling for bubble visibility
        setIsUserScrolling(true);
        if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = window.setTimeout(() => {
            setIsUserScrolling(false);
        }, 500);

        if (latest < 100) {
            // At top of page - original hero position
            setScrollPosition('hero');
        } else if (latest < heroHeight) {
            // Scrolling - hide the button
            setScrollPosition('scrolling');
        } else {
            // Past hero section - show at bottom corner
            setScrollPosition('bottom');
        }
    });


    // Initialize audio element from Supabase configuration
    useEffect(() => {
        let isMounted = true;
        
        const initAudio = async () => {
            let audioUrl = '/audio/background-music.mp3'; // Fallback
            
            try {
                const { data, error } = await supabase
                    .from('portfolio_settings')
                    .select('value')
                    .eq('key', 'music_config')
                    .single();
                
                if (!error && data?.value) {
                    const parsedData = JSON.parse(data.value);
                    if (parsedData.url) {
                        // Extract the path and enforce the public Supabase CDN URL to prevent 
                        // localhost mixed-content errors and to bypass Vercel serverless function streaming limits
                        const rawUrl = parsedData.url;
                        const storagePathMatch = rawUrl.indexOf('/storage/v1/object/public/');
                        if (storagePathMatch !== -1) {
                            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
                            audioUrl = `${supabaseUrl}${rawUrl.substring(storagePathMatch)}`;
                        } else {
                            audioUrl = rawUrl;
                        }
                    }
                }
            } catch (err) {
                console.error("Failed to load custom music, using fallback", err);
            }

            if (!isMounted) return;

            const audio = new Audio(audioUrl);
            audio.crossOrigin = 'anonymous'; // Important for Web Audio API visualizer using external URLs
            audio.loop = true;
            audio.volume = 0;
            audio.preload = 'none';
            audioRef.current = audio;

            // Ensure loop works by re-setting it after load
            const handleLoadedMetadata = () => {
                audio.loop = true;
            };
            audio.addEventListener('loadedmetadata', handleLoadedMetadata);

            // Backup: manually restart if ended (shouldn't happen with loop=true)
            const handleEnded = () => {
                if (audioRef.current && audioRef.current.loop) {
                    audioRef.current.currentTime = 0;
                    audioRef.current.play().catch(err => console.log('Replay failed:', err));
                }
            };
            audio.addEventListener('ended', handleEnded);
            
            // Clean up function bound to audio element
            (audio as any)._cleanup = () => {
                audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
                audio.removeEventListener('ended', handleEnded);
                audio.pause();
                audio.removeAttribute('src');
                audio.load();
            };
        };

        initAudio();

        return () => {
            isMounted = false;
            if (audioRef.current) {
                if ((audioRef.current as any)._cleanup) {
                    (audioRef.current as any)._cleanup();
                }
                audioRef.current = null;
            }
            if (fadeIntervalRef.current) {
                clearInterval(fadeIntervalRef.current);
            }
        };
    }, []);

    // Setup audio analyser for frequency visualization
    const setupAudioAnalyser = useCallback(() => {
        if (!audioRef.current || audioContextRef.current) return;

        try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = audioContext;

            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.8;
            analyserRef.current = analyser;

            const source = audioContext.createMediaElementSource(audioRef.current);
            source.connect(analyser);
            analyser.connect(audioContext.destination);
            sourceRef.current = source;
        } catch (err) {
            console.log('Audio analyser setup failed:', err);
        }
    }, []);

    // Start frequency analysis loop — throttled on mobile
    const startFrequencyAnalysis = useCallback(() => {
        if (!analyserRef.current) return;

        const analyser = analyserRef.current;
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        let frameCount = 0;
        // On mobile, only analyze every Nth frame to reduce CPU load
        const skipFrames = mobilePerf.isMobile ? 3 : 2; // ~20 FPS on mobile, ~30 FPS on desktop

        const analyze = () => {
            frameCount++;
            if (frameCount % skipFrames !== 0) {
                animationFrameRef.current = requestAnimationFrame(analyze);
                return;
            }

            analyser.getByteFrequencyData(dataArray);

            // Calculate bass (0-10), mid (10-50), high (50-128) ranges
            let bass = 0, mid = 0, high = 0;

            for (let i = 0; i < 10; i++) bass += dataArray[i];
            bass = (bass / 10) / 255;

            for (let i = 10; i < 50; i++) mid += dataArray[i];
            mid = (mid / 40) / 255;

            for (let i = 50; i < bufferLength; i++) high += dataArray[i];
            high = (high / (bufferLength - 50)) / 255;

            const average = (bass + mid + high) / 3;

            // Scale by mobile audio reactive factor
            const scale = mobilePerf.audioReactiveScale;
            audioFrequencyDispatcher.emit({
                bass: bass * scale,
                mid: mid * scale,
                high: high * scale,
                average: average * scale
            });

            animationFrameRef.current = requestAnimationFrame(analyze);
        };

        analyze();
    }, [mobilePerf.isMobile, mobilePerf.audioReactiveScale]);

    // Stop frequency analysis
    const stopFrequencyAnalysis = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        // Send zero values when stopped
        audioFrequencyDispatcher.emit({ bass: 0, mid: 0, high: 0, average: 0 });
    }, []);

    // Fade in function
    const fadeIn = useCallback(() => {
        if (!audioRef.current) return;

        const audio = audioRef.current;
        audio.volume = 0;
        audio.loop = true;

        // Setup audio analyser before playing
        setupAudioAnalyser();

        audio.play().then(() => {
            // Start frequency analysis after playback starts
            startFrequencyAnalysis();
        }).catch(err => console.log('Audio play failed:', err));

        const steps = fadeDuration / 50;
        const volumeStep = targetVolume / steps;

        if (fadeIntervalRef.current) {
            clearInterval(fadeIntervalRef.current);
        }

        fadeIntervalRef.current = window.setInterval(() => {
            if (audio.volume + volumeStep >= targetVolume) {
                audio.volume = targetVolume;
                if (fadeIntervalRef.current) {
                    clearInterval(fadeIntervalRef.current);
                    fadeIntervalRef.current = null;
                }
            } else {
                audio.volume += volumeStep;
            }
        }, 50);
    }, [setupAudioAnalyser, startFrequencyAnalysis]);

    // Fade out function
    const fadeOut = useCallback(() => {
        if (!audioRef.current) return;

        const audio = audioRef.current;
        const currentVolume = audio.volume;
        const steps = fadeDuration / 50;
        const volumeStep = currentVolume / steps;

        if (fadeIntervalRef.current) {
            clearInterval(fadeIntervalRef.current);
        }

        fadeIntervalRef.current = window.setInterval(() => {
            if (audio.volume - volumeStep <= 0) {
                audio.volume = 0;
                audio.pause();
                stopFrequencyAnalysis(); // Stop frequency analysis when paused
                if (fadeIntervalRef.current) {
                    clearInterval(fadeIntervalRef.current);
                    fadeIntervalRef.current = null;
                }
            } else {
                audio.volume -= volumeStep;
            }
        }, 50);
    }, [stopFrequencyAnalysis]);

    const [showBubble, setShowBubble] = useState(false);
    const [bubbleText, setBubbleText] = useState("Bet you won't click this! 🎵");
    const bubbleTimerRef = useRef<number | null>(null);

    // Initial challenge bubble after a short delay
    useEffect(() => {
        const timer = setTimeout(() => {
            setShowBubble(true);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    // ... existing audio useEffect ...

    // Toggle music with snap animation
    const toggleMusic = () => {
        const newState = !isPlaying;

        // Hide bubble immediately on interaction
        setShowBubble(false);
        if (bubbleTimerRef.current) {
            clearTimeout(bubbleTimerRef.current);
        }

        // Start snap animation with new timestamp to force GIF refresh
        setSnapTimestamp(Date.now());
        setIsSnapping(true);

        // After snap animation plays
        setTimeout(() => {
            setIsSnapping(false);
            setIsPlaying(newState);

            if (newState) {
                fadeIn();
            } else {
                fadeOut();
            }

            onMusicStateChange?.(newState);

            // Trigger follow-up bubble after 8 seconds (7-10s range)
            bubbleTimerRef.current = window.setTimeout(() => {
                if (newState) {
                    // Music ON -> "Don't like the real me?"
                    setBubbleText("Don't like the real me? I can be professional too 👔");
                } else {
                    // Music OFF -> "Too quiet?"
                    setBubbleText("Too quiet? Bring the party back! 🎉");
                }
                setShowBubble(true);
            }, 8000);

        }, 1500); // GIF plays for 1.5 seconds
    };

    // Determine button position based on scroll state
    const getPositionClasses = () => {
        if (scrollPosition === 'hero') {
            // Original position - right side near text on mobile, bottom right on desktop
            return 'top-[62%] right-4 md:bottom-6 md:top-auto md:right-6';
        } else if (scrollPosition === 'bottom') {
            // Bottom corner position when scrolled down
            return 'bottom-4 right-4 md:bottom-6 md:right-6';
        }
        return 'bottom-4 right-4 md:bottom-6 md:right-6';
    };

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Determine visibility
    const isVisible = scrollPosition !== 'scrolling';

    return (
        <AnimatePresence>
            {isVisible && (
                <div className={`fixed ${getPositionClasses()} z-50`}>
                    {/* Chat Bubble - Hidden on mobile hero to avoid text overlap */}
                    <AnimatePresence>
                        {showBubble && (!isHovered || isMobile) && !isUserScrolling && !(isMobile && scrollPosition === 'hero') && (
                            <motion.div
                                className="absolute bottom-full right-0 mb-3 bg-white dark:bg-gray-900/95 dark:backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-primary-100 dark:border-gray-700 pointer-events-none w-max max-w-[200px] origin-bottom-right"
                                initial={{ opacity: 0, y: 10, scale: 0.8, x: 0 }}
                                animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
                                exit={{ opacity: 0, y: 4, scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                <p className="text-xs md:text-sm text-gray-800 dark:text-gray-200 font-medium leading-relaxed">
                                    {bubbleText}
                                </p>
                                {/* Triangle Arrow */}
                                <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white dark:bg-gray-900 border-b border-r border-primary-100 dark:border-gray-700 transform rotate-45"></div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.button
                        className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm shadow-lg border border-primary-200 dark:border-gray-700 flex items-center justify-center transition-colors hover:bg-primary-50 dark:hover:bg-gray-800 relative"
                        onClick={toggleMusic}
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.3 }}
                        aria-label={isPlaying ? 'Pause music' : 'Play music'}
                        key={scrollPosition}
                    >
                        {/* Pulse ring when playing — disabled on low-end mobile */}
                        <AnimatePresence>
                            {isPlaying && !mobilePerf.disableAudioReactive && (
                                <motion.div
                                    className="absolute inset-0 rounded-full border-2 border-primary-400"
                                    initial={{ scale: 1, opacity: 1 }}
                                    animate={{ scale: 1.5, opacity: 0 }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                                />
                            )}
                        </AnimatePresence>

                        {/* Sound wave animation when playing — disabled on mobile */}
                        <AnimatePresence>
                            {isPlaying && !mobilePerf.disableAudioReactive && (
                                <motion.div
                                    className="absolute inset-0 rounded-full"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    {[...Array(3)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            className="absolute inset-0 rounded-full border border-primary-300"
                                            animate={{
                                                scale: [1, 1.3 + i * 0.2],
                                                opacity: [0.6, 0]
                                            }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                delay: i * 0.4,
                                                ease: "easeOut"
                                            }}
                                        />
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Snap Icon */}
                        <motion.div
                            className="relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center overflow-hidden rounded-full"
                            animate={{ scale: isHovered ? 1.1 : 1 }}
                            transition={{ duration: 0.3 }}
                        >
                            <AnimatePresence mode="popLayout">
                                {/* Static image when music is off (Time Stone Reset) */}
                                {!isPlaying && !isSnapping && (
                                    <>
                                        <motion.img
                                            key="static-off"
                                            src="/asset/music_snap/static-snap.png"
                                            alt="Click to snap"
                                            className="absolute inset-0 w-full h-full object-contain opacity-60 grayscale"
                                            initial={{ opacity: 1, scale: 1.1 }}
                                            animate={{ opacity: 0.6, scale: 1 }}
                                            transition={{ duration: 0.4 }}
                                        />
                                        {/* Green Time Stone Flash */}
                                        <motion.div
                                            className="absolute inset-0 rounded-full bg-green-400 mix-blend-screen"
                                            initial={{ opacity: 0.8, scale: 1.2 }}
                                            animate={{ opacity: 0, scale: 1.5 }}
                                            transition={{ duration: 0.6, ease: "easeOut" }}
                                        />
                                    </>
                                )}

                                {/* Animated GIF when snapping */}
                                {isSnapping && (
                                    <motion.img
                                        key={`snapping-${snapTimestamp}`}
                                        src={`/asset/music_snap/${isPlaying ? 'snap-back.gif' : 'snap.gif'}?t=${snapTimestamp}`}
                                        alt={isPlaying ? "Time Stone Reversal!" : "Snapping!"}
                                        className={`absolute inset-0 w-full h-full object-contain ${isPlaying ? 'scale-150' : ''}`}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                    />
                                )}

                                {/* Colored static image when music is on (Snap Complete) */}
                                {isPlaying && !isSnapping && (
                                    <>
                                        <motion.img
                                            key="static-on"
                                            src="/asset/music_snap/static-snap.png"
                                            alt="Music playing"
                                            className="absolute inset-0 w-full h-full object-contain opacity-100"
                                            initial={{ opacity: 1, scale: 1.1 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.4 }}
                                        />
                                        {/* White/Purple Flash */}
                                        <motion.div
                                            className="absolute inset-0 rounded-full bg-indigo-300 mix-blend-screen"
                                            initial={{ opacity: 0.8, scale: 1.2 }}
                                            animate={{ opacity: 0, scale: 1.5 }}
                                            transition={{ duration: 0.6, ease: "easeOut" }}
                                        />
                                    </>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Tooltip - only show on desktop */}
                        <AnimatePresence>
                            {isHovered && (
                                <motion.span
                                    className="absolute -top-10 right-0 px-3 py-1 bg-dark text-white text-xs md:text-sm rounded-lg whitespace-nowrap hidden md:block"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                >
                                    {isPlaying ? 'Pause Music' : 'Play Music'}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </motion.button>
                </div>
            )}
        </AnimatePresence>
    );
};

export default MusicButton;

