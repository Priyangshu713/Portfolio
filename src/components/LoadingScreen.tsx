import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';
import Logo from './Logo';

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

// Floating particle component for background
const FloatingParticle: React.FC<{ delay: number; size: number; x: number; y: number }> = ({
  delay, size, x, y
}) => (
  <motion.div
    className="absolute rounded-full"
    style={{
      width: size,
      height: size,
      left: `${x}%`,
      top: `${y}%`,
      background: `radial-gradient(circle, rgba(var(--primary-600) / 0.6) 0%, rgba(var(--primary-200) / 0.2) 70%, transparent 100%)`,
    }}
    initial={{ opacity: 0, scale: 0 }}
    animate={{
      opacity: [0, 0.8, 0.4, 0.8, 0],
      scale: [0, 1.2, 1, 1.2, 0],
      y: [-20, 20, -20],
      x: [-10, 10, -10],
    }}
    transition={{
      duration: 4 + Math.random() * 2,
      delay,
      repeat: Infinity,
      ease: "easeInOut"
    }}
  />
);

// Morphing shape component for background
const MorphingShape: React.FC<{ index: number }> = ({ index }) => {
  const colors = [
    'rgba(var(--primary-500) / 0.15)',
    'rgba(var(--primary-300) / 0.12)',
    'rgba(var(--primary-200) / 0.1)',
    'rgba(var(--primary-100) / 0.08)',
  ];

  const sizes = [300, 400, 350, 280];
  const positions = [
    { x: -15, y: -20 },
    { x: 60, y: -10 },
    { x: -10, y: 50 },
    { x: 70, y: 60 },
  ];

  return (
    <motion.div
      className="absolute rounded-full blur-3xl"
      style={{
        width: sizes[index],
        height: sizes[index],
        background: colors[index],
        left: `${positions[index].x}%`,
        top: `${positions[index].y}%`,
      }}
      animate={{
        scale: [1, 1.2, 0.9, 1.1, 1],
        x: [0, 30, -20, 10, 0],
        y: [0, -20, 30, -10, 0],
        rotate: [0, 45, -30, 15, 0],
      }}
      transition={{
        duration: 8 + index * 2,
        repeat: Infinity,
        ease: "easeInOut",
        delay: index * 0.5,
      }}
    />
  );
};

// Time Stone style letter reveal - matching ThanosText.tsx
interface LetterParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
}

const TimeStoneLetterReveal: React.FC<{
  letter: string;
  index: number;
  isVisible: boolean;
}> = ({ letter, index, isVisible }) => {
  // Generate particles that converge into the letter (Time Stone style)
  const particles = useMemo<LetterParticle[]>(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: 0,
      y: 0,
      size: 2 + Math.random() * 4,
      delay: (i / 8) * 0.3,
      offsetX: 60 + Math.random() * 50,
      offsetY: -30 - Math.random() * 40,
      rotation: 90 + Math.random() * 90
    })), []
  );

  const letterDelay = index * 0.12;

  return (
    <span className="relative inline-block" style={{ minWidth: letter === ' ' ? '0.3em' : 'auto' }}>
      {/* Converging dust particles - Time Stone style */}
      <AnimatePresence>
        {isVisible && particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: '50%',
              top: '50%',
              width: particle.size,
              height: particle.size,
              backgroundColor: 'rgba(var(--primary-600) / 0.8)',
              boxShadow: `0 0 ${particle.size * 2}px rgba(var(--primary-600) / 0.6)`,
              marginLeft: -particle.size / 2,
              marginTop: -particle.size / 2,
            }}
            initial={{
              opacity: 0,
              scale: 0.3,
              x: particle.offsetX,
              y: particle.offsetY,
              rotate: particle.rotation
            }}
            animate={{
              opacity: [0.3, 0.8, 0.9, 0.5, 0],
              scale: [0.3, 0.8, 1, 0.6, 0],
              x: [particle.offsetX, particle.offsetX * 0.4, particle.offsetX * 0.1, 0, 0],
              y: [particle.offsetY, particle.offsetY * 0.4, particle.offsetY * 0.1, 0, 0],
              rotate: [particle.rotation, particle.rotation * 0.4, particle.rotation * 0.1, 0, 0]
            }}
            transition={{
              duration: 1.0,
              delay: letterDelay + particle.delay,
              ease: "easeOut"
            }}
          />
        ))}
      </AnimatePresence>

      {/* The actual letter - fades in with blur like ThanosText */}
      <motion.span
        className="text-4xl md:text-5xl font-serif font-bold tracking-wider inline-block relative"
        style={{
          color: 'var(--text-main)',
        }}
        initial={{
          opacity: 0,
          y: 15,
          filter: 'blur(5px)'
        }}
        animate={isVisible ? {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)'
        } : {
          opacity: 0,
          y: 15,
          filter: 'blur(5px)'
        }}
        transition={{
          duration: 0.5,
          delay: letterDelay + 0.2,
          ease: [0.25, 0.1, 0.25, 1]
        }}
      >
        {letter}
      </motion.span>
    </span>
  );
};

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const mobilePerf = useMobileOptimizations();
  const [loadingStyle, setLoadingStyle] = useState('default');
  const [progress, setProgress] = useState(0);
  const [nameRevealed, setNameRevealed] = useState(false);
  const [canExit, setCanExit] = useState(false);
  const fullName = "PRIYANGSHU";

  // Generate background particles — reduced on mobile
  const bgParticles = useMemo(() => {
    const count = mobilePerf.simplifiedLoadingScreen ? 4 : (mobilePerf.isMobile ? 6 : 15);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      delay: i * 0.3,
      size: 4 + Math.random() * 8,
      x: Math.random() * 100,
      y: Math.random() * 100,
    }));
  }, [mobilePerf.simplifiedLoadingScreen, mobilePerf.isMobile]);

  // Start name reveal when progress reaches 10% (almost immediately)
  useEffect(() => {
    if (progress >= 10 && !nameRevealed) {
      setNameRevealed(true);
    }
  }, [progress, nameRevealed]);

  // Progress simulation - starts fast, slows for name animation
  useEffect(() => {
    const timer = setTimeout(() => {
      if (progress < 100) {
        setProgress(prev => {
          // Fast start to reach 10% quickly, then slow down for name animation
          const increment = prev < 10
            ? Math.floor(Math.random() * 5) + 8  // Very fast: 8-12 to reach 10% quickly
            : prev < 70
              ? Math.floor(Math.random() * 3) + 2  // Slower: 2-4 during name reveal
              : Math.floor(Math.random() * 5) + 3; // Normal: 3-7 after name
          return Math.min(prev + increment, 100);
        });
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [progress]);

  // Only allow exit after progress is 100% AND enough time for name animation
  useEffect(() => {
    if (progress >= 100) {
      // Wait extra time to ensure name is fully visible
      const exitTimer = setTimeout(() => {
        setCanExit(true);
      }, 1500); // 1.5 seconds after reaching 100%

      return () => clearTimeout(exitTimer);
    }
  }, [progress]);

  // Trigger exit
  useEffect(() => {
    if (canExit) {
      const timer = setTimeout(() => {
        onLoadingComplete();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [canExit, onLoadingComplete]);

  // Read loading style from theme
  useEffect(() => {
    const style = document.documentElement.dataset.loadingStyle || 'default';
    setLoadingStyle(style);
    
    // Bypass immediately if style is 'none'
    if (style === 'none') {
      onLoadingComplete();
    }
    // Faster exit for minimal style
    else if (style === 'minimal') {
      setTimeout(() => setCanExit(true), 800);
    }
  }, [onLoadingComplete]);

  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  if (loadingStyle === 'none') return null;

  if (loadingStyle === 'minimal') {
    return (
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-md"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: 'blur(5px)' }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <motion.div 
            className="w-16 h-16 border-4 border-gray-200 dark:border-gray-800 border-t-primary-500 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
        style={{
          backgroundColor: 'var(--page-bg)'
        }}
        initial={{ opacity: 1 }}
        exit={{
          opacity: 0,
          scale: 1.1,
          filter: 'blur(10px)'
        }}
        transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
      >
        {/* Background morphing shapes — disabled on mobile for perf */}
        {!mobilePerf.disableGradientAnimations && (
          <div className="absolute inset-0 overflow-hidden">
            {[0, 1, 2, 3].map(i => (
              <MorphingShape key={i} index={i} />
            ))}
          </div>
        )}

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden">
          {bgParticles.map(p => (
            <FloatingParticle key={p.id} {...p} />
          ))}
        </div>

        {/* Animated grid lines — disabled on mobile */}
        {!mobilePerf.disableGradientAnimations && (
          <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage: `
                  linear-gradient(to right, rgb(var(--primary-500)) 1px, transparent 1px),
                  linear-gradient(to bottom, rgb(var(--primary-500)) 1px, transparent 1px)
                `,
                backgroundSize: '60px 60px',
              }}
              animate={{
                x: [0, 60],
                y: [0, 60],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          </div>
        )}

        {/* Main content container */}
        <motion.div
          className="relative z-10 flex flex-col items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* Circular progress indicator */}
          <div className="relative mb-12">
            {/* Outer glow ring */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(var(--primary-500) / 0.3) 0%, transparent 70%)',
                transform: 'scale(1.8)',
              }}
              animate={{
                scale: [1.8, 2.2, 1.8],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            {/* Progress circle */}
            <svg
              width="140"
              height="140"
              className="transform -rotate-90"
            >
              {/* Background circle */}
              <circle
                cx="70"
                cy="70"
                r="54"
                stroke="rgba(var(--primary-600) / 0.15)"
                strokeWidth="4"
                fill="none"
              />
              {/* Animated progress circle */}
              <motion.circle
                cx="70"
                cy="70"
                r="54"
                stroke="url(#progressGradient)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
              {/* Gradient definition */}
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgb(var(--primary-600))" />
                  <stop offset="50%" stopColor="rgb(var(--primary-300))" />
                  <stop offset="100%" stopColor="rgb(var(--primary-200))" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                className="flex flex-col items-center"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                {/* Custom Image Logo */}
                <motion.div
                  className="relative w-16 h-16"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Logo className="w-full h-full object-contain text-primary-500" />
                </motion.div>
              </motion.div>
            </div>

            {/* Orbiting dot */}
            <motion.div
              className="absolute w-3 h-3 rounded-full"
              style={{
                background: 'linear-gradient(135deg, rgb(var(--primary-600)) 0%, rgb(var(--primary-100)) 100%)',
                boxShadow: '0 0 15px rgba(var(--primary-500) / 0.6)',
                top: '50%',
                left: '50%',
                marginTop: '-6px',
                marginLeft: '-6px',
              }}
              animate={{
                x: [0, 67, 0, -67, 0],
                y: [-67, 0, 67, 0, -67],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          </div>

          {/* Text reveal section - Time Stone style */}
          <div className="mb-8 flex flex-col items-center justify-center">
            {/* Name with Time Stone particle convergence */}
            <div className="flex items-center">
              {fullName.split('').map((letter, i) => (
                <TimeStoneLetterReveal
                  key={i}
                  letter={letter}
                  index={i}
                  isVisible={nameRevealed}
                />
              ))}
            </div>

            {/* Subtitle */}
            <motion.p
              className="text-sm md:text-base text-gray-400 tracking-[0.3em] uppercase mt-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: nameRevealed ? 1 : 0, y: nameRevealed ? 0 : 10 }}
              transition={{ duration: 0.6, delay: fullName.length * 0.12 + 0.5 }}
            >
              Data Analyst | ML Engineer
            </motion.p>
          </div>

          {/* Progress percentage */}
          <motion.div
            className="relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <motion.span
              className="text-6xl md:text-7xl font-light tracking-tight"
              style={{
                background: 'linear-gradient(135deg, rgb(var(--primary-600)) 0%, rgb(var(--primary-300)) 50%, rgb(var(--primary-200)) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {progress}
            </motion.span>
            <span
              className="text-2xl md:text-3xl font-light ml-1"
              style={{
                background: 'linear-gradient(135deg, rgb(var(--primary-600)) 0%, rgb(var(--primary-200)) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              %
            </span>
          </motion.div>

          {/* Loading bar */}
          <motion.div
            className="w-48 md:w-64 h-[2px] mt-6 overflow-hidden rounded-full"
            style={{ backgroundColor: 'rgba(var(--primary-500) / 0.15)' }}
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, rgb(var(--primary-600)) 0%, rgb(var(--primary-300)) 50%, rgb(var(--primary-600)) 100%)',
                backgroundSize: '200% 100%',
              }}
              initial={{ width: "0%" }}
              animate={{
                width: `${progress}%`,
                backgroundPosition: ['0% 50%', '100% 50%']
              }}
              transition={{
                width: { duration: 0.3, ease: "easeOut" },
                backgroundPosition: { duration: 1.5, repeat: Infinity, ease: "linear" }
              }}
            />
          </motion.div>

          {/* Status text */}
          <motion.p
            className="text-xs text-gray-400 mt-4 tracking-widest uppercase"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            {progress < 30 ? 'Initializing...' :
              progress < 60 ? 'Loading assets...' :
                progress < 90 ? 'Almost there...' :
                  'Ready'}
          </motion.p>
        </motion.div>

        {/* Bottom decorative elements */}
        <motion.div
          className="absolute bottom-8 flex gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'rgb(var(--primary-600))' }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LoadingScreen;
