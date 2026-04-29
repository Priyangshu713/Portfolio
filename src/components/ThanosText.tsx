import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';

interface ThanosTextProps {
    normalText: string;
    funText: string;
    isFunMode: boolean;
    className?: string;
}

interface Particle {
    id: number;
    x: number;
    y: number;
    size: number;
    color: string;
    delay: number;
    // Pre-calculated random offsets for smooth animation
    offsetX: number;
    offsetY: number;
    rotation: number;
}

const ThanosText: React.FC<ThanosTextProps> = ({
    normalText,
    funText,
    isFunMode,
    className = ''
}) => {
    const mobilePerf = useMobileOptimizations();
    const [currentText, setCurrentText] = useState(normalText);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [phase, setPhase] = useState<'idle' | 'snapping' | 'expanding' | 'revealing'>('idle');
    const [isInView, setIsInView] = useState(false);
    const [pendingModeChange, setPendingModeChange] = useState<boolean | null>(null);
    const [isReversing, setIsReversing] = useState(false); // Time Stone effect when going back to professional
    const textRef = useRef<HTMLSpanElement>(null);
    const containerRef = useRef<HTMLSpanElement>(null);
    const prevModeRef = useRef(isFunMode);
    const hasAnimatedRef = useRef(false);

    // Setup intersection observer
    useEffect(() => {
        if (!containerRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    setIsInView(entry.isIntersecting);
                });
            },
            { threshold: 0.3, rootMargin: '0px' }
        );

        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    // Create dust particles - green for Time Stone (reversing), pink for regular snap
    const createDustParticles = useCallback((reversing: boolean) => {
        if (!textRef.current) return [];
        // Skip particles entirely if disabled
        if (mobilePerf.disableParticles) return [];

        const rect = textRef.current.getBoundingClientRect();
        const newParticles: Particle[] = [];
        const particleCount = mobilePerf.isMobile
            ? Math.min(mobilePerf.maxParticleCount, 8)
            : 50;

        for (let i = 0; i < particleCount; i++) {
            newParticles.push({
                id: i,
                x: Math.random() * rect.width,
                y: Math.random() * rect.height,
                size: 2 + Math.random() * 5,
                // Green particles for Time Stone, accent color for regular snap
                color: reversing
                    ? `rgba(34, 197, 94, ${0.5 + Math.random() * 0.5})` // Green
                    : `rgba(var(--primary-500) / ${0.5 + Math.random() * 0.5})`, // Accent color
                delay: (i / particleCount) * 0.4,
                // Pre-calculate random offsets
                offsetX: 80 + Math.random() * 60,
                offsetY: -40 - Math.random() * 30,
                rotation: 120 + Math.random() * 60
            });
        }

        return newParticles;
    }, [mobilePerf.disableParticles, mobilePerf.isMobile, mobilePerf.maxParticleCount]);

    // Trigger animation when mode changes
    const triggerAnimation = useCallback((targetMode: boolean) => {
        const targetText = targetMode ? funText : normalText;
        const reversing = !targetMode; // Going back to professional = Time Stone effect
        hasAnimatedRef.current = true;
        setIsReversing(reversing);

        if (reversing) {
            // TIME STONE: Text appears first, then particles converge
            setPhase('revealing');
            setCurrentText(targetText);

            // Wait for text to render before creating particles
            // This ensures textRef has proper dimensions
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    const newParticles = createDustParticles(reversing);
                    setParticles(newParticles);
                });
            });

            // Clear particles and green effect after animation
            const idleTimer = setTimeout(() => {
                setPhase('idle');
                setParticles([]);
                setIsReversing(false);
            }, 2000);

            return () => clearTimeout(idleTimer);
        } else {
            // REGULAR SNAP: Phased animation with dissolve first
            setPhase('snapping');
            const newParticles = createDustParticles(reversing);
            setParticles(newParticles);

            // Phase 2: Text is gone, now expand/contract
            const expandTimer = setTimeout(() => {
                setPhase('expanding');
                setCurrentText(targetText);
            }, 700);

            // Phase 3: Reveal new text word by word
            const revealTimer = setTimeout(() => {
                setPhase('revealing');
            }, 1100);

            // Phase 4: Back to idle
            const idleTimer = setTimeout(() => {
                setPhase('idle');
                setParticles([]);
                setIsReversing(false);
            }, 2500);

            return () => {
                clearTimeout(expandTimer);
                clearTimeout(revealTimer);
                clearTimeout(idleTimer);
            };
        }
    }, [funText, normalText, createDustParticles]);

    // Track mode changes
    useEffect(() => {
        if (prevModeRef.current !== isFunMode) {
            prevModeRef.current = isFunMode;
            // If in view, animate immediately. Otherwise, queue the change.
            if (isInView) {
                triggerAnimation(isFunMode);
            } else {
                setPendingModeChange(isFunMode);
                hasAnimatedRef.current = false;
            }
        }
    }, [isFunMode, isInView, triggerAnimation]);

    // When scrolling brings text into view with a pending change
    useEffect(() => {
        if (isInView && pendingModeChange !== null && !hasAnimatedRef.current) {
            triggerAnimation(pendingModeChange);
            setPendingModeChange(null);
        }
    }, [isInView, pendingModeChange, triggerAnimation]);

    // Split text into words for staggered reveal
    const words = currentText.split(' ');

    return (
        <span ref={containerRef} className="relative inline-block">
            {/* Dust particles */}
            <AnimatePresence>
                {particles.length > 0 && (
                    <span
                        className="absolute inset-0 pointer-events-none"
                        style={{ overflow: 'visible', zIndex: 10 }}
                    >
                        {particles.map((particle) => (
                            <motion.span
                                key={particle.id}
                                className="absolute rounded-full"
                                style={{
                                    left: particle.x,
                                    top: particle.y,
                                    width: particle.size,
                                    height: particle.size,
                                    backgroundColor: particle.color,
                                    boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`
                                }}
                                // Time Stone: particles converge IN, Regular snap: particles fly OUT
                                initial={isReversing ? {
                                    opacity: 0,
                                    scale: 0.3,
                                    x: particle.offsetX,
                                    y: particle.offsetY,
                                    rotate: particle.rotation
                                } : {
                                    opacity: 0.9,
                                    scale: 1,
                                    x: 0,
                                    y: 0,
                                    rotate: 0
                                }}
                                animate={isReversing ? {
                                    // Time Stone: converge smoothly to form text
                                    opacity: [0.3, 0.7, 0.9, 0.6, 0],
                                    scale: [0.3, 0.7, 1, 0.7, 0],
                                    x: [particle.offsetX, particle.offsetX * 0.5, particle.offsetX * 0.15, 0, 0],
                                    y: [particle.offsetY, particle.offsetY * 0.5, particle.offsetY * 0.15, 0, 0],
                                    rotate: [particle.rotation, particle.rotation * 0.5, particle.rotation * 0.1, 0, 0]
                                } : {
                                    // Regular snap: disperse away
                                    opacity: [0.9, 0.6, 0.3, 0],
                                    scale: [1, 0.7, 0.4, 0],
                                    x: [0, particle.offsetX * 0.3, particle.offsetX * 0.7, particle.offsetX * 1.2],
                                    y: [0, particle.offsetY * 0.3, particle.offsetY * 0.7, particle.offsetY * 1.2],
                                    rotate: [0, particle.rotation * 0.4, particle.rotation * 0.8, particle.rotation * 1.5]
                                }}
                                transition={{
                                    duration: isReversing ? 1.0 : 1.6,
                                    delay: particle.delay,
                                    ease: "easeOut"
                                }}
                            />
                        ))}
                    </span>
                )}
            </AnimatePresence>

            {/* Main text container */}
            <span ref={textRef}>
                <AnimatePresence mode="wait">
                    {/* Snapping phase - text dissolving */}
                        {phase === 'snapping' && (
                            <motion.span
                                key="snapping"
                                className={className}
                                initial={{ opacity: 1, filter: mobilePerf.disableHeavyBlur ? 'none' : 'blur(0px)' }}
                                animate={{
                                    opacity: 0,
                                    filter: mobilePerf.disableHeavyBlur ? 'none' : 'blur(6px)',
                                    scale: 0.97
                                }}
                                transition={{ duration: mobilePerf.reducedMotion ? 0.2 : 0.5, ease: 'easeOut' }}
                            >
                                {currentText}
                            </motion.span>
                    )}

                    {/* Expanding phase - invisible placeholder for smooth height change */}
                    {phase === 'expanding' && (
                        <motion.span
                            key="expanding"
                            className={className}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0 }}
                            style={{ visibility: 'hidden' }}
                        >
                            {currentText}
                        </motion.span>
                    )}

                    {/* Revealing phase - words appear one by one */}
                    {(phase === 'revealing' || phase === 'idle') && (
                        <motion.span
                            key={`reveal-${currentText}`}
                            className={className}
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 1 },
                                visible: {
                                    opacity: 1,
                                    transition: {
                                        // Slower stagger for Time Stone, faster for regular
                                        staggerChildren: isReversing ? 0.08 : 0.05,
                                        delayChildren: isReversing ? 0.3 : 0
                                    }
                                }
                            }}
                            style={{ display: 'inline' }}
                        >
                            {words.map((word, index) => (
                                <motion.span
                                    key={`${word}-${index}`}
                                    variants={{
                                        hidden: {
                                            opacity: 0,
                                            y: isReversing ? 15 : 10,
                                            filter: isReversing ? 'blur(5px)' : 'blur(3px)'
                                        },
                                        visible: {
                                            opacity: 1,
                                            y: 0,
                                            filter: 'blur(0px)',
                                            transition: {
                                                // Slower reveal for Time Stone
                                                duration: isReversing ? 0.5 : 0.35,
                                                ease: [0.25, 0.1, 0.25, 1]
                                            }
                                        }
                                    }}
                                    style={{
                                        display: 'inline-block',
                                        marginRight: '0.25em',
                                        color: isReversing && phase === 'revealing' ? '#22c55e' : 'inherit',
                                        textShadow: isReversing && phase === 'revealing' ? '0 0 20px #22c55e, 0 0 40px #22c55e' : 'none',
                                        // Staggered transition - first word fades first, last word fades last
                                        transition: `color 0.4s ease-out ${0.8 + index * 0.06}s, text-shadow 0.4s ease-out ${0.8 + index * 0.06}s`
                                    }}
                                >
                                    {word}
                                </motion.span>
                            ))}
                        </motion.span>
                    )}
                </AnimatePresence>
            </span>
        </span>
    );
};

export default ThanosText;
