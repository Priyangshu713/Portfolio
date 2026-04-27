import React, { useEffect, useRef, useState } from 'react';

/**
 * ThemeTransition — Unified theme transition manager.
 *
 * Supports multiple effects:
 * - CRT Glitch: RGB overlay flash with scanlines & shake
 * - Page Peel: 3D corner curl revealing new theme
 * - Shutter Burst: Venetian blind strips from alternating sides
 *
 * Mount once at the app level. Listens for 'triggerThemeTransition'
 * custom event. The event detail should contain { onSwapTheme: () => void }
 * which is called at the optimal moment during the animation.
 */

export const fireThemeTransition = (onSwapTheme: () => void) => {
    window.dispatchEvent(new CustomEvent('triggerThemeTransition', {
        detail: { onSwapTheme }
    }));
};

// Backward compat alias
export const fireGlitchTransition = () => {
    // No-op when called without callback (kept for import compat)
};

// ─── SHUTTER STRIP COUNT ───
const SHUTTER_STRIPS = 8;

const ThemeTransition: React.FC = () => {
    // ─── GLITCH REFS ───
    const layer1Ref = useRef<HTMLDivElement>(null);
    const layer2Ref = useRef<HTMLDivElement>(null);
    const layer3Ref = useRef<HTMLDivElement>(null);
    const scanlineRef = useRef<HTMLDivElement>(null);

    // ─── PAGE PEEL STATE ───
    const [peelActive, setPeelActive] = useState(false);
    const [peelBgColor, setPeelBgColor] = useState('');
    const peelRef = useRef<HTMLDivElement>(null);

    // ─── SHUTTER STATE ───
    const [shutterActive, setShutterActive] = useState(false);
    const [shutterAnimating, setShutterAnimating] = useState(false);
    const [shutterBgColor, setShutterBgColor] = useState('');
    const stripRefs = useRef<(HTMLDivElement | null)[]>([]);

    const isAnimatingRef = useRef(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

    // ─── Get current page background color ───
    const getCurrentBgColor = () => {
        const root = document.documentElement;
        return getComputedStyle(root).getPropertyValue('--page-bg-color').trim() || '#f9fafb';
    };

    useEffect(() => {
        const handleTransition = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            const onSwapTheme: (() => void) | undefined = detail?.onSwapTheme;

            if (isAnimatingRef.current) return;
            isAnimatingRef.current = true;

            const root = document.documentElement;
            const effect = root.dataset.transitionEffect || 'glitch';

            // On mobile, check if transitions are disabled for performance
            const isMobileDevice = window.innerWidth < 768 || 'ontouchstart' in window;
            const mobileTier = root.dataset.mobileTier;
            if (isMobileDevice && (mobileTier === 'low' || mobileTier === 'mid')) {
                // Skip animation — instant swap for performance
                onSwapTheme?.();
                isAnimatingRef.current = false;
                return;
            }

            switch (effect) {
                case 'glitch':
                    triggerGlitch(onSwapTheme);
                    break;
                case 'page_peel':
                    triggerPagePeel(onSwapTheme);
                    break;
                case 'shutter_burst':
                    triggerShutterBurst(onSwapTheme);
                    break;
                default:
                    // No effect — swap immediately
                    onSwapTheme?.();
                    isAnimatingRef.current = false;
                    break;
            }
        };

        window.addEventListener('triggerThemeTransition', handleTransition);
        return () => {
            window.removeEventListener('triggerThemeTransition', handleTransition);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ═══════════════════════════════════════════
    // EFFECT 1: CRT GLITCH
    // ═══════════════════════════════════════════
    const triggerGlitch = (onSwapTheme?: () => void) => {
        const root = document.documentElement;
        root.classList.remove('glitch-active');

        const layers = [
            { el: layer1Ref.current, cls: 'glitch-layer-1' },
            { el: layer2Ref.current, cls: 'glitch-layer-2' },
            { el: layer3Ref.current, cls: 'glitch-layer-3' },
            { el: scanlineRef.current, cls: 'glitch-scanlines-active' },
        ];

        layers.forEach(({ el, cls }) => el?.classList.remove(cls));
        void document.body.offsetHeight;
        root.classList.add('glitch-active');
        layers.forEach(({ el, cls }) => el?.classList.add(cls));

        const durationStr = getComputedStyle(root).getPropertyValue('--glitch-duration').trim();
        const duration = parseFloat(durationStr) || 300;

        // Swap theme at 35% through the animation
        setTimeout(() => onSwapTheme?.(), duration * 0.35);

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            root.classList.remove('glitch-active');
            layers.forEach(({ el, cls }) => el?.classList.remove(cls));
            isAnimatingRef.current = false;
        }, duration + 50);
    };

    // ═══════════════════════════════════════════
    // EFFECT 2: PAGE PEEL
    // ═══════════════════════════════════════════
    const triggerPagePeel = (onSwapTheme?: () => void) => {
        // Capture current background before theme changes
        const bgColor = getCurrentBgColor();
        setPeelBgColor(bgColor);
        setPeelActive(true);

        // Wait a frame for React to render the overlay
        requestAnimationFrame(() => {
            const peelEl = peelRef.current;
            if (peelEl) {
                peelEl.classList.remove('page-peel-active');
                void peelEl.offsetHeight;

                // Swap theme NOW (overlay is covering the page)
                onSwapTheme?.();

                // Start the peel animation to reveal the new theme
                requestAnimationFrame(() => {
                    peelEl.classList.add('page-peel-active');
                });
            }
        });

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setPeelActive(false);
            isAnimatingRef.current = false;
        }, 500);
    };

    // ═══════════════════════════════════════════
    // EFFECT 3: SHUTTER BURST
    // ═══════════════════════════════════════════
    const triggerShutterBurst = (onSwapTheme?: () => void) => {
        // Capture current background
        const bgColor = getCurrentBgColor();
        setShutterBgColor(bgColor);
        setShutterActive(true);
        setShutterAnimating(false);

        // Wait for React to render strips
        requestAnimationFrame(() => {
            // Strips are now visible covering the viewport with old bg color
            // Swap theme underneath
            setTimeout(() => {
                onSwapTheme?.();

                // Now animate strips away to reveal new theme
                requestAnimationFrame(() => {
                    setShutterAnimating(true);
                });
            }, 60);
        });

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setShutterActive(false);
            setShutterAnimating(false);
            isAnimatingRef.current = false;
        }, 450);
    };

    return (
        <>
            {/* ─── GLITCH LAYERS (always mounted, hidden until triggered) ─── */}
            <div ref={layer1Ref} className="glitch-overlay" style={{ backgroundColor: 'var(--glitch-color-1)' }} />
            <div ref={layer2Ref} className="glitch-overlay" style={{ backgroundColor: 'var(--glitch-color-2)' }} />
            <div ref={layer3Ref} className="glitch-overlay" style={{ backgroundColor: 'var(--glitch-color-3)' }} />
            <div ref={scanlineRef} className="glitch-overlay--scanlines" />

            {/* ─── PAGE PEEL OVERLAY ─── */}
            {peelActive && (
                <div
                    ref={peelRef}
                    className="page-peel-overlay"
                    style={{ backgroundColor: peelBgColor }}
                >
                    <div className="page-peel-shadow" />
                </div>
            )}

            {/* ─── SHUTTER BURST STRIPS ─── */}
            {shutterActive && (
                <div className="shutter-container">
                    {Array.from({ length: SHUTTER_STRIPS }).map((_, i) => {
                        const stripHeight = 100 / SHUTTER_STRIPS;
                        const isEven = i % 2 === 0;
                        const delayMs = i * 25; // Staggered timing

                        return (
                            <div
                                key={i}
                                ref={el => { stripRefs.current[i] = el; }}
                                className={`shutter-strip ${shutterAnimating ? (isEven ? 'shutter-strip-left' : 'shutter-strip-right') : ''}`}
                                style={{
                                    top: `${i * stripHeight}%`,
                                    height: `calc(${stripHeight}% + 1px)`, // +1px to prevent sub-pixel gaps
                                    backgroundColor: shutterBgColor,
                                    animationDelay: shutterAnimating ? `${delayMs}ms` : '0ms',
                                }}
                            />
                        );
                    })}
                </div>
            )}
        </>
    );
};

export default ThemeTransition;
