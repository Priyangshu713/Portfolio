import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { Download, ChevronDown, X, AlertTriangle, BarChart, Target, Globe, Zap, Activity, Fingerprint, Code, Users, Server, Smartphone, BarChart3, BookOpen, Database, ArrowRight } from 'lucide-react';
import { useInView } from 'react-intersection-observer';
import ThanosText from './ThanosText';
import { AudioFrequencyData, audioFrequencyDispatcher } from '../utils/audioDispatcher';
import { fireConfetti } from '../utils/confetti';
import { getSetting } from '../lib/settingsStorage';
import { getStats, incrementLiveCounter, HeroStat } from '../lib/statStorage';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';
import ResumeDownloadModal from './ResumeDownloadModal';

const ICON_MAP: Record<string, React.FC<any>> = {
  BarChart, Target, Globe, Zap, Activity, Fingerprint, Code, Users, Server, Smartphone, BarChart3, BookOpen, Database
};

// Animated counter component
const AnimatedCounter: React.FC<{ value: number; suffix?: string; duration?: number }> = ({ value, suffix = '', duration = 1.5 }) => {
  const count = useMotionValue(0);
  const [displayValue, setDisplayValue] = useState(0);
  const [counterRef, counterInView] = useInView({ triggerOnce: true, threshold: 0.5 });

  useEffect(() => {
    if (counterInView) {
      const controls = animate(count, value, {
        duration,
        ease: [0.19, 1, 0.22, 1],
        onUpdate: (v) => setDisplayValue(Math.round(v))
      });
      return controls.stop;
    }
  }, [count, value, duration, counterInView]);

  return <span ref={counterRef}>{displayValue}{suffix}</span>;
};

interface HeroProps {
  isMusicPlaying?: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
}

const Hero: React.FC<HeroProps> = ({
  isMusicPlaying = false
}) => {
  const [audioFrequency, setAudioFrequency] = useState<AudioFrequencyData>({
    bass: 0, mid: 0, high: 0, average: 0
  });
  const mobilePerf = useMobileOptimizations();
  const containerRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isPhotoSnapping, setIsPhotoSnapping] = useState(false);
  const [isPhotoReversing, setIsPhotoReversing] = useState(false);
  const prevMusicRef = useRef(isMusicPlaying);

  const [resumeUrl, setResumeUrl] = useState<string>('/asset/Resume.pdf');
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [heroStats, setHeroStats] = useState<HeroStat[]>([]);
  const [liveOffsets, setLiveOffsets] = useState<Record<number, number>>({});
  const [heroLayout, setHeroLayout] = useState('default');

  useEffect(() => {
    const checkLayout = () => {
      setHeroLayout(document.documentElement.dataset.heroLayout || 'default');
    };
    checkLayout();
    
    // Listen for live preview changes from ThemeCustomizer
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        if (m.attributeName === 'data-hero-layout') checkLayout();
      });
    });
    observer.observe(document.documentElement, { attributes: true });
    
    return () => observer.disconnect();
  }, []);

  // Localized subscription for high-frequency audio visualizer data
  useEffect(() => {
    if (!isMusicPlaying) {
      setAudioFrequency({ bass: 0, mid: 0, high: 0, average: 0 });
      return;
    }

    return audioFrequencyDispatcher.subscribe((data) => {
      setAudioFrequency(data);
    });
  }, [isMusicPlaying]);

  useEffect(() => {
    getSetting('resume_url').then(url => {
      if (url) setResumeUrl(url);
    });

    let intervals: NodeJS.Timeout[] = [];
    const loadStats = async () => {
      const data = await getStats();
      setHeroStats(data);

      const liveStats = data.filter(s => s.is_live_counter);
      for (const stat of liveStats) {
        incrementLiveCounter(stat.id);
        const minDelay = 60 * 1000;
        const maxDelay = 10 * 60 * 1000;

        const scheduleNext = () => {
          const delay = minDelay + Math.random() * (maxDelay - minDelay);
          const timerId = setTimeout(() => {
            setLiveOffsets(prev => ({
              ...prev,
              [stat.id]: (prev[stat.id] || 0) + 1
            }));
            scheduleNext();
          }, delay);
          intervals.push(timerId);
        };
        scheduleNext();
      }
    };
    loadStats();

    return () => intervals.forEach(clearTimeout);
  }, []);

  // Mobile detection and disclaimer state
  const [isMobile, setIsMobile] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [canCloseDisclaimer, setCanCloseDisclaimer] = useState(false);
  const [disclaimerMode, setDisclaimerMode] = useState<'professional' | 'cool' | null>(null);
  const [isDisclaimerSnapping, setIsDisclaimerSnapping] = useState(false);
  const [disclaimerParticles, setDisclaimerParticles] = useState<{ id: number; x: number; y: number; size: number; color: string; offsetX: number; offsetY: number }[]>([]);

  // Preload normal profile image immediately for the hero section
  useEffect(() => {
    const img = new Image();
    img.decoding = 'async';
    img.src = '/asset/profile/Normal-profile.png';
  }, []);

  // Preload the Cool profile image only when music mode is first activated
  const coolImagePreloaded = useRef(false);
  useEffect(() => {
    if (isMusicPlaying && !coolImagePreloaded.current) {
      coolImagePreloaded.current = true;
      const img = new Image();
      img.decoding = 'async';
      img.src = '/asset/profile/Cool-profile.png';
    }
  }, [isMusicPlaying]);

  // Detect mobile on mount
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Show disclaimer after 2s delay, track per mode
  useEffect(() => {
    if (!isMobile) return;

    const currentMode = isMusicPlaying ? 'cool' : 'professional';
    const dismissedKey = `disclaimerDismissed_${currentMode}`;

    if (sessionStorage.getItem(dismissedKey)) {
      setShowDisclaimer(false);
      return;
    }

    const showTimer = setTimeout(() => {
      setShowDisclaimer(true);
      setDisclaimerMode(currentMode);
      setCanCloseDisclaimer(false);
      setTimeout(() => setCanCloseDisclaimer(true), 3000);
    }, 2000);

    return () => clearTimeout(showTimer);
  }, [isMobile, isMusicPlaying]);

  const dismissDisclaimer = () => {
    // On mobile low-end, skip particle animation entirely
    if (!mobilePerf.disableParticles) {
      const particleCount = mobilePerf.isMobile ? Math.min(10, mobilePerf.maxParticleCount) : 30;
      const newParticles = [];
      for (let i = 0; i < particleCount; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 180,
          y: Math.random() * 80,
          size: 3 + Math.random() * 5,
          color: `rgba(var(--primary-500) / ${0.5 + Math.random() * 0.5})`,
          offsetX: 60 + Math.random() * 100,
          offsetY: -30 - Math.random() * 50
        });
      }
      setDisclaimerParticles(newParticles);
      setIsDisclaimerSnapping(true);
    }

    setTimeout(() => {
      setShowDisclaimer(false);
      setIsDisclaimerSnapping(false);
      setDisclaimerParticles([]);
      if (disclaimerMode) {
        sessionStorage.setItem(`disclaimerDismissed_${disclaimerMode}`, 'true');
      }
    }, mobilePerf.disableParticles ? 300 : 1200);
  };

  const getTierDescription = () => {
    switch(mobilePerf.deviceTier) {
      case 'high': return 'high-end';
      case 'mid': return 'mid-range';
      case 'low': return 'low-end';
      default: return 'mobile';
    }
  };

  const disclaimerText = isMusicPlaying
    ? `Tuned specifically for your ${getTierDescription()} device! ⚡ Super smooth performance here, but the crazy animations are unlocked on desktop! 😎✨`
    : `Experience tailored for your device! We've detected a ${getTierDescription()} device and optimized performance accordingly. Visit on a desktop for the fully immersive animated experience.`;

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current || window.innerWidth < 768) return;

      const elements = containerRef.current.querySelectorAll('.parallax-element');
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const moveX = (e.clientX - centerX) / 25;
      const moveY = (e.clientY - centerY) / 25;

      elements.forEach((el) => {
        const depth = parseInt(el.getAttribute('data-depth') || '1');
        const htmlEl = el as HTMLElement;
        htmlEl.style.transform = `translate(${moveX * depth}px, ${moveY * depth}px)`;
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Create dust particles for profile photo snap
  const createPhotoParticles = useCallback((reversing: boolean) => {
    // If particles are disabled on mobile, return empty
    if (mobilePerf.disableParticles) return [];

    const newParticles: Particle[] = [];
    const particleCount = mobilePerf.isMobile ? Math.min(mobilePerf.maxParticleCount, 20) : 80;
    const size = 320;

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = Math.random() * (size / 2);
      newParticles.push({
        id: i,
        x: size / 2 + Math.cos(angle) * radius,
        y: size / 2 + Math.sin(angle) * radius,
        size: 3 + Math.random() * 6,
        color: reversing
          ? `rgba(34, 197, 94, ${0.5 + Math.random() * 0.5})`
          : `rgba(var(--primary-500) / ${0.5 + Math.random() * 0.5})`,
        delay: (i / particleCount) * 0.4,
        offsetX: 80 + Math.random() * 60,
        offsetY: -40 - Math.random() * 30,
        rotation: 120 + Math.random() * 60
      });
    }

    return newParticles;
  }, [mobilePerf.disableParticles, mobilePerf.isMobile, mobilePerf.maxParticleCount]);

  // Trigger snap effect when music state changes
  useEffect(() => {
    if (prevMusicRef.current !== isMusicPlaying) {
      const reversing = !isMusicPlaying;
      prevMusicRef.current = isMusicPlaying;

      setIsPhotoSnapping(true);
      setIsPhotoReversing(reversing);
      const newParticles = createPhotoParticles(reversing);
      setParticles(newParticles);

      setTimeout(() => {
        setIsPhotoSnapping(false);
      }, reversing ? 400 : 800);

      setTimeout(() => {
        setParticles([]);
        setIsPhotoReversing(false);
      }, reversing ? 1500 : 2500);
    }
  }, [isMusicPlaying, createPhotoParticles]);

  const textVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.08 * i,
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1]
      }
    })
  };

  // Professional designation titles
  const designations = [
    "Data Analyst",
    "BI Specialist",
    "Insight Engineer",
    "Problem Solver"
  ];

  // Fun/casual designation titles
  const funDesignations = [
    "Spreadsheet Wizard 🧙‍♂️",
    "Chart Whisperer 📊",
    "Data Ninja 🥷",
    "Number Cruncher 🔢"
  ];

  // Text content
  const texts = {
    greeting: {
      normal: "Hi, I'm",
      fun: "Hey YOU! Yeah, you scrolling there 👋 I'm"
    },
    description: {
      normal: "I turn raw, chaotic data into clear business decisions. From dashboards that drive strategy to models that predict outcomes — I build the analytical foundation companies rely on.",
      fun: "So you're looking for someone who can make sense of your data chaos? 🤔 Well, guess what — you just found them! Let me show you what happens when a DATA NERD meets YOUR business problems... spoiler: MAGIC happens ✨"
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center relative overflow-hidden pt-20 pb-24" ref={containerRef}>

      {/* ─── Background layer ─────────────────────────────── */}
      <div className="absolute inset-0 -z-10">
        {/* Top-right accent — high freq (static on mobile for GPU savings) */}
        {mobilePerf.disableGradientAnimations ? (
          <div className="absolute top-[-80px] right-[-80px] w-[500px] h-[500px] rounded-full bg-primary-100 opacity-30" style={{ filter: mobilePerf.disableHeavyBlur ? 'none' : 'blur(24px)' }} />
        ) : (
          <motion.div
            className="absolute top-[-80px] right-[-80px] w-[500px] h-[500px] rounded-full bg-primary-100 blur-3xl parallax-element opacity-40"
            data-depth="2"
            animate={{
              scale: isMusicPlaying ? 1 + audioFrequency.high * 0.5 * mobilePerf.audioReactiveScale : 1,
              opacity: isMusicPlaying ? 0.3 + audioFrequency.high * 0.4 * mobilePerf.audioReactiveScale : 0.35
            }}
            transition={{ duration: 0.1, ease: "easeOut" }}
          />
        )}
        {/* Bottom-left accent — bass freq */}
        {mobilePerf.disableGradientAnimations ? (
          <div className="absolute bottom-[-100px] left-[-100px] w-[600px] h-[600px] rounded-full bg-primary-200 opacity-20" style={{ filter: mobilePerf.disableHeavyBlur ? 'none' : 'blur(24px)' }} />
        ) : (
          <motion.div
            className="absolute bottom-[-100px] left-[-100px] w-[600px] h-[600px] rounded-full bg-primary-200 blur-3xl parallax-element opacity-25"
            data-depth="1.5"
            animate={{
              scale: isMusicPlaying ? 1 + audioFrequency.bass * 0.6 * mobilePerf.audioReactiveScale : 1,
              opacity: isMusicPlaying ? 0.2 + audioFrequency.bass * 0.5 * mobilePerf.audioReactiveScale : 0.2
            }}
            transition={{ duration: 0.1, ease: "easeOut" }}
          />
        )}
        {/* Center mid-tone — mid freq */}
        {mobilePerf.disableGradientAnimations ? (
          <div className="absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] rounded-full bg-primary-100 opacity-15" style={{ filter: mobilePerf.disableHeavyBlur ? 'none' : 'blur(24px)' }} />
        ) : (
          <motion.div
            className="absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] rounded-full bg-primary-100 blur-3xl parallax-element animated-gradient opacity-20"
            data-depth="1"
            animate={{
              scale: isMusicPlaying ? 1 + audioFrequency.mid * 0.4 * mobilePerf.audioReactiveScale : 1,
              opacity: isMusicPlaying ? 0.2 + audioFrequency.mid * 0.4 * mobilePerf.audioReactiveScale : 0.15
            }}
            transition={{ duration: 0.1, ease: "easeOut" }}
          />
        )}
      </div>

      {/* ─── Main grid ────────────────────────────────────────── */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-8 md:gap-12 items-center w-full transition-all duration-500 ${
        heroLayout === 'reversed' ? 'md:grid-cols-[auto_1fr]' : 
        heroLayout === 'centered' || heroLayout === 'minimal' ? 'md:grid-cols-1 justify-items-center text-center' : 
        'md:grid-cols-[1fr_auto]'
      }`}>

        {/* ── Left: Text content ─────────────────────────────── */}
        <div className={`flex flex-col ${
          heroLayout === 'reversed' ? 'order-2 md:order-2 items-start' : 
          heroLayout === 'centered' || heroLayout === 'minimal' ? 'order-2 items-center justify-center text-center' : 
          'order-2 md:order-1 items-start'
        }`}>

          {/* Greeting badge */}
          <motion.div
            className="mb-4"
            custom={0}
            initial="hidden"
            animate="visible"
            variants={textVariants}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-200 text-primary-600 text-sm font-medium tracking-wide">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
              <ThanosText
                normalText={texts.greeting.normal}
                funText={texts.greeting.fun}
                isFunMode={isMusicPlaying}
              />
            </span>
          </motion.div>

          {/* Name */}
          <motion.h1
            className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold mb-3 leading-tight tracking-tight text-reveal"
            custom={1}
            initial="hidden"
            animate="visible"
            variants={textVariants}
          >
            Priyangshu<br />Dutta
          </motion.h1>

          {/* Cycling role title */}
          <motion.div
            className="h-10 mb-6 overflow-hidden"
            custom={2}
            initial="hidden"
            animate="visible"
            variants={textVariants}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isMusicPlaying ? 'fun' : 'normal'}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [0, -40, -80, -120, 0]
                }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  y: {
                    duration: 8,
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatDelay: 1
                  },
                  opacity: { duration: 0.35 },
                  scale: { duration: 0.35 }
                }}
              >
                {(isMusicPlaying ? funDesignations : designations).map((title, idx) => (
                  <div key={idx} className="h-10 flex items-center">
                    <p className="text-xl md:text-2xl font-medium text-primary-500 tracking-wide">{title}</p>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Description */}
          <motion.p
            className="text-base md:text-lg text-gray-600 mb-8 max-w-[520px] leading-relaxed"
            custom={3}
            initial="hidden"
            animate="visible"
            variants={textVariants}
          >
            <ThanosText
              normalText={texts.description.normal}
              funText={texts.description.fun}
              isFunMode={isMusicPlaying}
            />
          </motion.p>

          {/* CTAs */}
          <motion.div
            className={`flex flex-row flex-wrap gap-3 mb-10 ${heroLayout === 'centered' || heroLayout === 'minimal' ? 'justify-center' : ''}`}
            custom={4}
            initial="hidden"
            animate="visible"
            variants={textVariants}
          >
            <motion.a
              href="#projects"
              className={`btn btn-primary inline-flex items-center gap-2 whitespace-nowrap ${mobilePerf.disableShineEffects ? '' : 'pulse-glow'}`}
              whileHover={mobilePerf.isMobile ? undefined : { scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
            >
              View My Work
              <ArrowRight size={16} />
            </motion.a>
            <motion.button
              className={`btn btn-outline inline-flex items-center gap-2 whitespace-nowrap ${mobilePerf.disableShineEffects ? '' : 'shine'}`}
              whileHover={mobilePerf.isMobile ? undefined : { scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={(e) => {
                setIsResumeModalOpen(true);
                if (!mobilePerf.disableConfetti) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (rect.left + rect.width / 2) / window.innerWidth;
                  const y = (rect.top + rect.height / 2) / window.innerHeight;
                  fireConfetti(x, y);
                }
              }}
            >
              <Download size={16} />
              Download CV
            </motion.button>
          </motion.div>

          {/* Stats row */}
          {heroStats.length > 0 && (
            <motion.div
              className="w-full"
              custom={5}
              initial="hidden"
              animate="visible"
              variants={textVariants}
            >
              <div className={`grid grid-cols-2 ${heroStats.length > 2 ? 'md:grid-cols-4' : ''} gap-3`}>
                {heroStats.map((stat) => {
                  const Icon = ICON_MAP[stat.icon] || BarChart;
                  const val = parseInt(stat.value, 10) || 0;
                  const effectiveVal = stat.is_live_counter ? val + (liveOffsets[stat.id] || 0) : val;

                  return (
                    <div
                      key={stat.id}
                      className="glass-card p-4 hover:shadow-md transition-all duration-300 relative overflow-hidden group cursor-default"
                    >
                      {/* Corner accent */}
                      <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-br from-primary-100/60 to-transparent rounded-bl-2xl -z-10 group-hover:scale-150 transition-transform duration-500" />

                      <div className="flex items-center gap-2 mb-2.5">
                        <div className="w-7 h-7 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center shrink-0">
                          <Icon size={14} />
                        </div>
                        {stat.is_live_counter && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-50 rounded-full border border-green-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-[9px] font-semibold text-green-700 uppercase tracking-widest">Live</span>
                          </span>
                        )}
                      </div>

                      <p className="text-2xl font-bold text-gray-900 font-serif leading-none mb-1">
                        <AnimatedCounter value={effectiveVal} suffix={stat.suffix || ''} />
                      </p>
                      <p className="text-xs text-gray-500 font-medium leading-tight">{stat.label}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* ── Right: Profile image ───────────────────────────── */}
        {heroLayout !== 'minimal' && (
        <motion.div
          className={`flex justify-center ${
              heroLayout === 'reversed' ? 'order-1 md:order-1 justify-center md:justify-start' : 
              heroLayout === 'centered' ? 'order-1 justify-center mb-8' : 
              'order-1 md:order-2 justify-center md:justify-end'
            }`}
          initial={{ opacity: 0, scale: 0.85, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative">
            {/* Audio-reactive rings */}
            {isMusicPlaying && !mobilePerf.disableAudioReactive && (
              <>
                {/* Bass ring — scales by audioReactiveScale on mobile */}
                <motion.div
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    left: '-12px',
                    top: '-12px',
                    right: '-12px',
                    bottom: '-12px',
                    border: `4px solid rgba(var(--primary-500) / ${0.5 + audioFrequency.bass * 0.5 * mobilePerf.audioReactiveScale})`,
                    boxShadow: mobilePerf.disableHeavyBlur ? 'none' : `0 0 ${10 + audioFrequency.bass * 30 * mobilePerf.audioReactiveScale}px rgba(var(--primary-500) / ${0.3 + audioFrequency.bass * 0.5 * mobilePerf.audioReactiveScale}), 
                                inset 0 0 ${5 + audioFrequency.bass * 15 * mobilePerf.audioReactiveScale}px rgba(var(--primary-500) / ${0.1 + audioFrequency.bass * 0.3 * mobilePerf.audioReactiveScale})`
                  }}
                  animate={{ scale: 1 + audioFrequency.bass * 0.12 * mobilePerf.audioReactiveScale }}
                  transition={{ duration: 0.05, ease: "linear" }}
                />
                {!isMobile && (
                  <>
                    {/* Mid ring — desktop only */}
                    <motion.div
                      className="absolute rounded-full pointer-events-none"
                      style={{
                        left: '-28px',
                        top: '-28px',
                        right: '-28px',
                        bottom: '-28px',
                        border: `3px dashed rgba(var(--primary-500) / ${0.3 + audioFrequency.mid * 0.4})`,
                        boxShadow: `0 0 ${8 + audioFrequency.mid * 20}px rgba(var(--primary-500) / ${0.2 + audioFrequency.mid * 0.3})`
                      }}
                      animate={{
                        scale: 1 + audioFrequency.mid * 0.08,
                        rotate: [0, 360]
                      }}
                      transition={{
                        scale: { duration: 0.03, ease: "linear" },
                        rotate: { duration: 8, repeat: Infinity, ease: "linear" }
                      }}
                    />
                    {/* High ring — desktop only */}
                    <motion.div
                      className="absolute rounded-full pointer-events-none"
                      style={{
                        left: '-45px',
                        top: '-45px',
                        right: '-45px',
                        bottom: '-45px',
                        border: `2px solid rgba(var(--primary-500) / ${0.2 + audioFrequency.high * 0.3})`,
                        boxShadow: `0 0 ${5 + audioFrequency.high * 15}px rgba(var(--primary-500) / ${0.1 + audioFrequency.high * 0.2})`
                      }}
                      animate={{
                        scale: 1 + audioFrequency.high * 0.05,
                        rotate: [360, 0]
                      }}
                      transition={{
                        scale: { duration: 0.03, ease: "linear" },
                        rotate: { duration: 12, repeat: Infinity, ease: "linear" }
                      }}
                    />
                  </>
                )}
              </>
            )}

            {/* Gradient halo behind photo */}
            {mobilePerf.disableGradientAnimations ? (
              <div className="w-[280px] h-[280px] md:w-[360px] md:h-[360px] lg:w-[400px] lg:h-[400px] rounded-full bg-gradient-to-br from-primary-100 via-primary-200 to-primary-300 opacity-80" />
            ) : (
              <motion.div
                className="w-[280px] h-[280px] md:w-[360px] md:h-[360px] lg:w-[400px] lg:h-[400px] rounded-full bg-gradient-to-br from-primary-100 via-primary-200 to-primary-300 parallax-element animated-gradient"
                animate={{
                  scale: isMusicPlaying ? 1 + audioFrequency.average * 0.08 * mobilePerf.audioReactiveScale : [1, 1.04, 1],
                  opacity: isMusicPlaying ? 0.85 + audioFrequency.average * 0.15 * mobilePerf.audioReactiveScale : [0.8, 1, 0.8]
                }}
                transition={isMusicPlaying ? { duration: 0.1, ease: "easeOut" } : {
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                data-depth="0.5"
              />
            )}

            {/* Decorative inner overlay — skip on mobile when blur is disabled */}
            {!mobilePerf.disableHeavyBlur && (
              <div className="absolute inset-0 w-[280px] h-[280px] md:w-[360px] md:h-[360px] lg:w-[400px] lg:h-[400px] rounded-full overflow-hidden">
                <div className="absolute top-0 left-1/4 w-1/2 h-full bg-primary-200/30 blur-md transform -rotate-45" />
                <div className="absolute bottom-0 right-1/4 w-1/2 h-full bg-primary-300/20 blur-md transform rotate-45" />
              </div>
            )}

            {/* Profile photo — disable floating animation on mobile */}
            <motion.div
              className="absolute inset-0 w-[280px] h-[280px] md:w-[360px] md:h-[360px] lg:w-[400px] lg:h-[400px] rounded-full overflow-hidden border-4 border-white shadow-2xl parallax-element"
              style={{ perspective: mobilePerf.isMobile ? undefined : 1000 }}
              animate={mobilePerf.disableFloatingDots ? undefined : {
                y: [0, -8, 0],
                rotate: [0, 1.5, 0, -1.5, 0]
              }}
              transition={mobilePerf.disableFloatingDots ? undefined : {
                y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 12, repeat: Infinity, ease: "easeInOut" }
              }}
              data-depth="0.8"
            >
              {/* Dust particles for snap effect */}
              <AnimatePresence>
                {particles.length > 0 && (
                  <span className="absolute inset-0 pointer-events-none z-20" style={{ overflow: 'visible' }}>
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
                        initial={isPhotoReversing ? {
                          opacity: 0.3, scale: 0.3,
                          x: particle.offsetX, y: particle.offsetY, rotate: particle.rotation
                        } : {
                          opacity: 0.9, scale: 1, x: 0, y: 0, rotate: 0
                        }}
                        animate={isPhotoReversing ? {
                          opacity: [0.3, 0.7, 0.9, 0.6, 0],
                          scale: [0.3, 0.7, 1, 0.7, 0],
                          x: [particle.offsetX, particle.offsetX * 0.5, particle.offsetX * 0.15, 0, 0],
                          y: [particle.offsetY, particle.offsetY * 0.5, particle.offsetY * 0.15, 0, 0],
                          rotate: [particle.rotation, particle.rotation * 0.5, particle.rotation * 0.1, 0, 0]
                        } : {
                          opacity: [0.9, 0.6, 0.3, 0],
                          scale: [1, 0.7, 0.4, 0],
                          x: [0, particle.offsetX * 0.3, particle.offsetX * 0.7, particle.offsetX * 1.2],
                          y: [0, particle.offsetY * 0.3, particle.offsetY * 0.7, particle.offsetY * 1.2],
                          rotate: [0, particle.rotation * 0.4, particle.rotation * 0.8, particle.rotation * 1.5]
                        }}
                        transition={{
                          duration: isPhotoReversing ? 1.0 : 1.6,
                          delay: particle.delay,
                          ease: "easeOut"
                        }}
                      />
                    ))}
                  </span>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.img
                  key={isMusicPlaying ? 'cool' : 'normal'}
                  src={isMusicPlaying ? '/asset/profile/Cool-profile.png' : '/asset/profile/Normal-profile.png'}
                  alt="Priyangshu Dutta — Data Analyst"
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0, filter: 'blur(8px)' }}
                  animate={{
                    opacity: isPhotoSnapping ? 0 : 1,
                    filter: isPhotoSnapping ? 'blur(8px)' : 'blur(0px)'
                  }}
                  exit={{ opacity: 0, filter: 'blur(8px)' }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </AnimatePresence>

              {/* Gradient overlay — simplified on mobile */}
              {!mobilePerf.disableGradientAnimations && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-tr from-primary-500/10 to-transparent pointer-events-none"
                  animate={{ opacity: isMusicPlaying ? [0.1, 0.4, 0.1] : 0.1 }}
                  transition={{ duration: 0.8, repeat: isMusicPlaying ? Infinity : 0 }}
                />
              )}

              {/* Music playing inner ring — disabled on mobile when audio reactive is off */}
              {isMusicPlaying && !mobilePerf.disableAudioReactive && (
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-primary-400/50 pointer-events-none"
                  animate={{ scale: [1, 1.08, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                />
              )}

              {/* Shine sweep — disabled on mobile */}
              {!mobilePerf.disableShineEffects && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{
                    duration: isMusicPlaying ? 1.5 : 3,
                    repeat: Infinity,
                    repeatDelay: isMusicPlaying ? 1 : 5
                  }}
                />
              )}
            </motion.div>

            {/* Floating accent dots — disabled on mobile when floating decorations are off */}
            {!mobilePerf.disableFloatingDots && [...Array(isMobile ? 2 : 5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2.5 h-2.5 rounded-full bg-primary-300/70"
                style={{
                  top: `${15 + i * 17}%`,
                  left: `${5 + i * 22}%`,
                }}
                animate={{ y: [0, -12, 0], opacity: [0.4, 0.9, 0.4] }}
                transition={{
                  duration: 3 + i * 0.7,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.4
                }}
              />
            ))}

            {/* Mobile disclaimer bubble */}
            <AnimatePresence>
              {showDisclaimer && isMobile && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: 20 }}
                  animate={{
                    opacity: isDisclaimerSnapping ? 0 : 1,
                    scale: isDisclaimerSnapping ? 0.8 : 1,
                    x: 0,
                    filter: isDisclaimerSnapping ? 'blur(2px)' : 'blur(0px)'
                  }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.8 }}
                  className="absolute top-1/2 -right-2 translate-x-full w-44 bg-white dark:bg-gray-900/95 dark:backdrop-blur-md rounded-2xl shadow-xl p-3 border-2 border-gray-200 dark:border-gray-700 z-30"
                  style={{ boxShadow: '4px 4px 0px rgba(0,0,0,0.1)' }}
                >
                  <AnimatePresence>
                    {isDisclaimerSnapping && disclaimerParticles.map((particle) => (
                      <motion.div
                        key={particle.id}
                        className="absolute rounded-full pointer-events-none"
                        style={{
                          left: particle.x, top: particle.y,
                          width: particle.size, height: particle.size,
                          backgroundColor: particle.color,
                        }}
                        initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                        animate={{ opacity: 0, x: particle.offsetX, y: particle.offsetY, scale: 0.5 }}
                        transition={{ duration: 1, ease: "easeOut", delay: particle.id * 0.02 }}
                      />
                    ))}
                  </AnimatePresence>

                  <div className="flex items-start gap-2">
                    <motion.div
                      animate={{ opacity: isDisclaimerSnapping ? [1, 0.4, 0] : [1, 0.4, 1] }}
                      transition={{
                        duration: isDisclaimerSnapping ? 0.8 : 2,
                        repeat: isDisclaimerSnapping ? 0 : Infinity,
                        ease: "easeInOut"
                      }}
                    >
                      <AlertTriangle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    </motion.div>
                    <p className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed font-medium">
                      {disclaimerText.split(' ').map((word, wordIndex) => (
                        <motion.span
                          key={wordIndex}
                          className="inline-block mr-1"
                          animate={{
                            opacity: isDisclaimerSnapping ? 0 : 1,
                            y: isDisclaimerSnapping ? -10 : 0,
                            filter: isDisclaimerSnapping ? 'blur(4px)' : 'blur(0px)'
                          }}
                          transition={{
                            duration: 0.4,
                            delay: isDisclaimerSnapping ? wordIndex * 0.05 : 0,
                            ease: "easeOut"
                          }}
                        >
                          {word}
                        </motion.span>
                      ))}
                    </p>
                  </div>
                  {canCloseDisclaimer && !isDisclaimerSnapping && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={dismissDisclaimer}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center transition-colors shadow-sm"
                      aria-label="Close"
                    >
                      <X size={12} className="text-gray-500 dark:text-gray-400" />
                    </motion.button>
                  )}
                  {/* Speech bubble tail outer border */}
                  <div
                    className="absolute top-1/2 -left-[14px] -translate-y-1/2 w-0 h-0 border-y-[9px] border-y-transparent border-r-[13px] border-r-gray-200 dark:border-r-gray-700 -z-10"
                  />
                  {/* Speech bubble tail inner fill */}
                  <div
                    className="absolute top-1/2 -left-3 -translate-y-1/2 w-0 h-0 border-y-[8px] border-y-transparent border-r-[12px] border-r-white dark:border-r-gray-900 drop-shadow-sm"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
        )}
      </div>

      {/* ─── Scroll indicator ─────────────────────────────────── */}
      <div className="hidden md:block">
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 0.8 }}
        >
          <motion.a
            href="#about"
            className="flex flex-col items-center gap-2 text-gray-400 hover:text-primary-500 transition-colors group"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="text-xs font-medium tracking-widest uppercase opacity-60 group-hover:opacity-100 transition-opacity">Scroll</span>
            <div className="w-10 h-10 rounded-full bg-white/70 backdrop-blur-sm shadow-sm border border-gray-100 flex items-center justify-center group-hover:bg-primary-50 group-hover:border-primary-200 transition-all">
              <ChevronDown size={18} className="text-primary-400 group-hover:text-primary-600 transition-colors" />
            </div>
          </motion.a>
        </motion.div>
      </div>
      <ResumeDownloadModal 
        isOpen={isResumeModalOpen} 
        onClose={() => setIsResumeModalOpen(false)} 
        resumeUrl={resumeUrl} 
      />
    </section>
  );
};

export default Hero;
