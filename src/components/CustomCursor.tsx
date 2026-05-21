import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const CustomCursor: React.FC = () => {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 400, mass: 0.5 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleScroll = useCallback(() => {
    setIsScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 800);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window)) {
      return;
    }

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    // Event delegation for present and future interactive elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      
      const interactive = target.closest('a, button, input, textarea, select, [role="button"], label');
      if (interactive) {
        setIsHovering(true);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const interactive = target.closest('a, button, input, textarea, select, [role="button"], label');
      if (interactive) {
        const relatedTarget = e.relatedTarget as HTMLElement;
        if (!relatedTarget || !relatedTarget.closest('a, button, input, textarea, select, [role="button"], label')) {
          setIsHovering(false);
        }
      }
    };

    window.addEventListener('mousemove', moveCursor, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    window.addEventListener('wheel', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    document.addEventListener('mouseenter', handleMouseEnter, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('mouseout', handleMouseOut, { passive: true });

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('wheel', handleScroll);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mouseout', handleMouseOut);

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [cursorX, cursorY, isVisible, handleScroll]);

  if (typeof window !== 'undefined' && (window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window))) {
    return null;
  }

  // Both paths have the same number of commands (M, C, C, C, C, Z) for smooth interpolation
  // Teardrop (pointed top, rounded bottom, tilted left via rotation)
  const teardropPath =
    'M16 2 C13 8, 8 15, 8 20 C8 22.2, 8.9 24.2, 10.3 25.7 C11.8 27.1, 13.8 28, 16 28 C18.2 28, 20.2 27.1, 21.7 25.7 C23.1 24.2, 24 22.2, 24 20 C24 15, 19 8, 16 2 Z';

  // Mouse/pill shape (rounded rect)
  const mousePath =
    'M8 10 C8 5, 10 2, 16 2 C22 2, 24 5, 24 10 C24 10, 24 14, 24 18 C24 18, 24 28, 16 28 C8 28, 8 18, 8 18 C8 14, 8 10, 8 10 Z';

  // Scroll wheel line: visible only during scroll
  const wheelTopY = isScrolling ? 10 : 14;
  const wheelBottomY = isScrolling ? 17 : 14;

  return (
    <div
      className="hidden md:block pointer-events-none fixed inset-0 z-[99999]"
      style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 0.3s ease', mixBlendMode: 'difference' }}
    >
      <motion.div
        className="fixed top-0 left-0 pointer-events-none flex items-center justify-center"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-16px',
          translateY: '-2px',
        }}
      >
        <motion.div
          className="relative flex items-center justify-center"
          animate={{
            scale: isClicking ? 0.85 : isHovering ? 1.2 : 1,
            rotate: isScrolling ? 0 : -25,
          }}
          transition={{
            type: 'spring',
            stiffness: 350,
            damping: 22,
            mass: 0.6,
          }}
          style={{
            width: 32,
            height: 32,
            transformOrigin: '16px 2px',
            filter: 'drop-shadow(0 2px 4px rgba(255,255,255,0.1))',
          }}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Single morphing path: teardrop ↔ mouse shape */}
            <motion.path
              className={`transition-colors duration-300 ${isClicking ? 'fill-primary-500 stroke-primary-500' : 'fill-transparent'}`}
              stroke={isClicking ? undefined : '#ffffff'}
              animate={{
                d: isScrolling ? mousePath : teardropPath,
              }}
              transition={{
                d: {
                  type: 'spring',
                  stiffness: 200,
                  damping: 25,
                  mass: 0.8,
                },
              }}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Scroll wheel line – morphs in/out */}
            <motion.line
              x1="16"
              x2="16"
              animate={{
                y1: wheelTopY,
                y2: wheelBottomY,
                opacity: isScrolling ? 1 : 0,
              }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 25,
                mass: 0.8,
              }}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={isScrolling ? 'cursor-scroll-wheel' : ''}
            />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default CustomCursor;
