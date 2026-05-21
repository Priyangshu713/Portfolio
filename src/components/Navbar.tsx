import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useScroll, useMotionValueEvent, useSpring, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Home, User, Zap, FolderKanban, BookOpen, PenTool, MessageSquare, Mail, Eye, Layout } from 'lucide-react';
import { fireConfetti } from '../utils/confetti';
import { applyTheme, applyExtendedTheme } from './ThemeProvider';
import { fireThemeTransition } from './GlitchTransition';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';
import Logo from './Logo';

const Navbar: React.FC = () => {
  const mobilePerf = useMobileOptimizations();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [navStyle, setNavStyle] = useState('floating');
  const [showProgress, setShowProgress] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [isAuto, setIsAuto] = useState(true);
  const [showRecruiterTip, setShowRecruiterTip] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();

  // Triple-click logo on mobile to activate recruiter mode
  const logoClickCount = useRef(0);
  const logoClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    logoClickCount.current += 1;

    if (logoClickTimer.current) clearTimeout(logoClickTimer.current);

    if (logoClickCount.current >= 3) {
      logoClickCount.current = 0;
      // Dispatch recruiter mode toggle event
      window.dispatchEvent(new CustomEvent('toggle-recruiter-mode'));
      return;
    }

    logoClickTimer.current = setTimeout(() => {
      // If not triple-click, normal behavior — scroll to home
      if (logoClickCount.current < 3) {
        scrollToSection('home');
      }
      logoClickCount.current = 0;
    }, 400);
  }, []);
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // Show recruiter tip if URL has ?ref=recruiter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('ref') === 'recruiter') {
      const timer = setTimeout(() => setShowRecruiterTip(true), 1500);
      const hideTimer = setTimeout(() => setShowRecruiterTip(false), 12000);
      return () => { clearTimeout(timer); clearTimeout(hideTimer); };
    }
  }, []);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]');
    
    const observerOptions = {
      root: null,
      rootMargin: '-40% 0px -50% 0px',
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach(section => observer.observe(section));

    return () => {
      sections.forEach(section => observer.unobserve(section));
      observer.disconnect();
    };
  }, []);

  // Read theme navbar/scroll settings
  useEffect(() => {
    const checkTheme = () => {
      const root = document.documentElement;
      setNavStyle(root.dataset.navbarStyle || 'floating');
      setShowProgress(root.dataset.scrollProgress !== 'false');
      setIsDark(root.dataset.isDark === 'true');
      setIsAuto(!sessionStorage.getItem('user_theme_preference'));
    };
    checkTheme();
    // Re-check after theme loads from Supabase (small delay)
    const timer = setTimeout(checkTheme, 2000);
    return () => clearTimeout(timer);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  // Dark / Light mode toggle handler
  const handleThemeToggle = () => {
    const root = document.documentElement;
    const effectKey = root.dataset.transitionEffect || 'glitch';
    const currentlyDark = root.dataset.isDark === 'true';
    const newMode = currentlyDark ? 'light' : 'dark';

    setIsAuto(false);
    setIsDark(newMode === 'dark');

    if (effectKey !== 'none') {
      // Fire transition; it will call applyNewMode at the optimal visual moment
      fireThemeTransition(() => applyNewMode(newMode));
    } else {
      // No animation, swap instantly
      applyNewMode(newMode);
    }
  };

  const applyNewMode = (newMode: string) => {
    sessionStorage.setItem('user_theme_preference', newMode);

    // Re-apply theme with the new mode
    const color = localStorage.getItem('theme_color') || 'indigo';
    const darkColor = localStorage.getItem('theme_color_dark') || color;
    const font = localStorage.getItem('theme_font') || 'modern';
    const radiusKey = localStorage.getItem('theme_radius') || 'rounded';
    const glass = localStorage.getItem('theme_glass') || 'subtle';
    const anim = localStorage.getItem('theme_animations') || 'subtle';
    const bgColor = localStorage.getItem('theme_bg_color') || 'slate';
    const bgColorDark = localStorage.getItem('theme_bg_color_dark') || bgColor;
    const bgPattern = localStorage.getItem('theme_bg_pattern') || 'dots';
    const bgPatternDark = localStorage.getItem('theme_bg_pattern_dark') || bgPattern;

    const combinedBgColor = `${bgColor}|${bgColorDark}`;
    const combinedPattern = `${bgPattern}|${bgPatternDark}`;

    applyTheme(color, font, radiusKey, glass, anim, newMode, combinedBgColor, darkColor);
    applyExtendedTheme(
      combinedPattern,
      localStorage.getItem('theme_section_spacing') || 'default',
      localStorage.getItem('theme_navbar_style') || 'floating',
      localStorage.getItem('theme_divider_style') || 'wave',
      localStorage.getItem('theme_scroll_progress') !== 'false',
      localStorage.getItem('theme_custom_cursor') !== 'false',
      localStorage.getItem('theme_button_style') || 'pill',
      localStorage.getItem('theme_shadow') || 'subtle',
      localStorage.getItem('theme_scroll_color') || 'accent',
      localStorage.getItem('theme_footer_style') || 'dark',
      localStorage.getItem('theme_title_style') || 'underline',
      localStorage.getItem('theme_hero_layout') || 'default',
      localStorage.getItem('theme_loading_style') || 'default',
      localStorage.getItem('theme_transition_effect') || 'glitch',
      localStorage.getItem('theme_glitch_intensity') || 'medium'
    );

    setIsDark(newMode === 'dark');
  };

  const navLinks = [
    { name: 'Home', href: '#home', icon: Home },
    { name: 'About', href: '#about', icon: User },
    { name: 'Skills', href: '#skills', icon: Zap },
    { name: 'Projects', href: '#projects', icon: FolderKanban },
    { name: 'Research', href: '#research', icon: BookOpen },
    { name: 'Blogs', href: '#blogs', icon: PenTool },
    { name: 'Testimonials', href: '#testimonials', icon: MessageSquare },
    { name: 'Contact', href: '#contact', icon: Mail },
  ];

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      // Close menu before scrolling on mobile
      setIsOpen(false);

      // Add a small delay to ensure menu closes smoothly before scrolling
      setTimeout(() => {
        window.scrollTo({
          top: section.offsetTop,
          behavior: 'smooth'
        });
      }, 100);
    }
  };

  // Button animation variants (desktop only)
  const buttonVariants = {
    initial: {
      boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.1), 0 2px 4px -1px rgba(99, 102, 241, 0.06)"
    },
    hover: {
      scale: 1.05,
      boxShadow: "0 10px 15px -3px rgba(99, 102, 241, 0.3), 0 4px 6px -2px rgba(99, 102, 241, 0.15)",
      transition: {
        scale: { duration: 0.2, ease: "easeOut" },
        boxShadow: { duration: 0.3, ease: "easeOut" }
      }
    },
    tap: {
      scale: 0.95,
      boxShadow: "0 2px 4px -1px rgba(99, 102, 241, 0.2), 0 1px 2px -1px rgba(99, 102, 241, 0.1)",
      transition: { duration: 0.1, ease: "easeIn" }
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (isOpen && !target.closest('.mobile-menu-container') && !target.closest('.mobile-menu-button')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  return (
    <>
      {/* Scroll Progress Bar */}
      {showProgress && (
        <motion.div
          className="fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left"
          style={{
            scaleX: smoothProgress,
            background: 'var(--scroll-gradient, linear-gradient(90deg, #6366F1, #8B5CF6, #6366F1))',
          }}
        />
      )}

      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
          ? 'shadow-lg py-3'
          : 'bg-transparent py-5'
          }`}
        style={{
          backdropFilter: mobilePerf.isMobile
            ? ((navStyle === 'solid' || isScrolled) ? 'blur(20px) saturate(190%)' : 'none')
            : navStyle === 'minimal' ? 'none' : (navStyle === 'solid' || isScrolled) ? `blur(${isScrolled ? '16px' : 'var(--glass-blur)'})` : 'none',
          WebkitBackdropFilter: mobilePerf.isMobile
            ? ((navStyle === 'solid' || isScrolled) ? 'blur(20px) saturate(190%)' : 'none')
            : navStyle === 'minimal' ? 'none' : (navStyle === 'solid' || isScrolled) ? `blur(${isScrolled ? '16px' : 'var(--glass-blur)'})` : 'none',
          backgroundColor: mobilePerf.isMobile
            ? ((navStyle === 'solid' || isScrolled) ? (isDark ? 'rgba(15, 23, 42, 0.65)' : 'rgba(255, 255, 255, 0.65)') : 'transparent')
            : navStyle === 'minimal' ? 'transparent'
            : navStyle === 'solid' ? (isDark ? `rgba(15, 23, 42, 0.98)` : `rgba(255, 255, 255, 0.98)`)
            : isScrolled ? (isDark ? `rgba(15, 23, 42, 0.98)` : `rgba(255, 255, 255, 0.98)`) : 'transparent',
          borderBottom: mobilePerf.isMobile
            ? 'none'
            : (navStyle === 'solid' || isScrolled) && navStyle !== 'minimal' ? (isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)') : 'none'
        }}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* Frosted Glass Light Refraction Overlays (Mobile only for premium feel) */}
        {(mobilePerf.isMobile && (navStyle === 'solid' || isScrolled)) && (
          <>
            {/* Prism sheen / light refraction overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-30"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 35%, rgba(238, 130, 238, 0.12) 48%, rgba(99, 102, 241, 0.08) 52%, rgba(6, 182, 212, 0.12) 56%, rgba(255,255,255,0) 65%, rgba(255,255,255,0.3) 100%)',
                mixBlendMode: 'overlay',
              }}
            />
            {/* Shimmering rainbow border representing light refraction at the edge of the glass */}
            <div
              className="absolute bottom-0 left-0 right-0 h-[1.5px] pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, rgba(99, 102, 241, 0.4) 0%, rgba(168, 85, 247, 0.5) 20%, rgba(236, 72, 153, 0.5) 40%, rgba(234, 179, 8, 0.4) 60%, rgba(20, 184, 166, 0.5) 80%, rgba(99, 102, 241, 0.4) 100%)',
                opacity: 0.9,
              }}
            />
          </>
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-between items-center relative">
            <div className="relative flex items-center">
              <motion.a
                onClick={handleLogoClick}
                href="#home"
                className="flex items-center space-x-2 cursor-pointer select-none relative z-10"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Logo className="h-14 w-auto object-contain text-primary-500" />
              </motion.a>

              <AnimatePresence>
                {showRecruiterTip && (
                  <motion.div
                    initial={{ opacity: 0, x: -20, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.8 }}
                    className="absolute left-full ml-4 top-1/2 -translate-y-1/2 w-64 p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl flex gap-3 items-start pointer-events-none"
                    style={{ zIndex: 100 }}
                  >
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0 mt-0.5">
                      <Zap size={14} className="text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 dark:text-white">
                        Hi Recruiter! 👋
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                        Tap my logo <strong className="text-primary-500">3 times</strong> to unlock a special recruiter snapshot view.
                      </p>
                    </div>
                    
                    {/* Speech bubble tail */}
                    <div className="absolute top-1/2 -left-[14px] -translate-y-1/2 w-0 h-0 border-y-[9px] border-y-transparent border-r-[13px] border-r-gray-200 dark:border-r-gray-700 -z-10" />
                    <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-0 h-0 border-y-[8px] border-y-transparent border-r-[12px] border-r-white dark:border-r-gray-900 drop-shadow-sm" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <motion.a
                  key={link.name}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.href.substring(1));
                  }}
                  href={link.href}
                  className={`text-dark hover:text-primary-500 font-medium transition-colors relative group cursor-pointer ${activeSection === link.href.substring(1) ? 'text-primary-500' : ''
                    }`}
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 0 }}
                >
                  {link.name}
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 bg-primary-500 transition-all duration-300 ${activeSection === link.href.substring(1) ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                  ></span>
                </motion.a>
              ))}


              <motion.a
                onClick={(e) => {
                  e.preventDefault();
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (rect.left + rect.width / 2) / window.innerWidth;
                  const y = (rect.top + rect.height / 2) / window.innerHeight;
                  fireConfetti(x, y);
                  scrollToSection('contact');
                }}
                href="#contact"
                className="btn btn-primary bg-primary-500/80 backdrop-blur-xl hover:bg-primary-500 pulse-glow overflow-hidden relative"
                variants={buttonVariants}
                initial="initial"
                whileHover="hover"
                whileTap="tap"
              >
                <span className="relative z-10">Hire Me</span>
                <motion.span
                  className="absolute inset-0 bg-gradient-to-r from-primary-400 to-primary-500 opacity-0"
                  initial={{ opacity: 0, scale: 0 }}
                  whileHover={{
                    opacity: 1,
                    scale: 1,
                    transition: { duration: 0.3 }
                  }}
                />
                <motion.span
                  className="absolute inset-0 bg-white/20"
                  initial={{ x: '-100%', opacity: 0 }}
                  whileHover={{
                    x: '100%',
                    opacity: 0.5,
                    transition: {
                      duration: 0.6,
                      ease: "easeInOut"
                    }
                  }}
                />
              </motion.a>
              {/* Dark / Light Mode Toggle */}
              <div className="relative flex flex-col items-center justify-center">
                <motion.button
                  onClick={handleThemeToggle}
                  className="relative w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 transition-all duration-300 overflow-hidden"
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  <motion.div
                    key={isDark ? 'sun' : 'moon'}
                    initial={{ y: -20, opacity: 0, rotate: -90 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: 20, opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                    {isDark ? (
                      <Sun size={18} className="text-yellow-400" />
                    ) : (
                      <Moon size={18} className="text-gray-600" />
                    )}
                  </motion.div>
                </motion.button>
                <AnimatePresence>
                  {isAuto && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.5, y: 5, transition: { duration: 0.2 } }}
                      className="absolute -bottom-4 z-10 text-[9px] font-bold text-primary-600 dark:text-primary-300 uppercase tracking-widest bg-primary-50 border border-primary-200 dark:bg-primary-900/60 dark:border-primary-700/50 px-1.5 py-px rounded pointer-events-none shadow-sm"
                    >
                      Auto
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Spacer for mobile so logo stays left-aligned */}
            <div className="md:hidden w-10" />
          </div>
        </div>
      </motion.nav>

      {/* ═══════════════════════════════════════════════════════════════
           MOBILE MENU — rendered OUTSIDE <motion.nav> to escape its
           stacking-context. This fixes the menu being hidden behind
           sections that also use z-50.
         ═══════════════════════════════════════════════════════════════ */}

      {/* ── Floating Hamburger Pill (always visible, mobile only) ── */}
      <motion.button
        onClick={toggleMenu}
        className="md:hidden fixed top-4 right-4 mobile-menu-button focus:outline-none"
        style={{ zIndex: 9999 }}
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.4, ease: 'easeOut' }}
      >
        <motion.div
          className="relative w-11 h-11 rounded-xl flex items-center justify-center overflow-hidden"
          style={{
            transition: 'background-color 0.4s ease, backdrop-filter 0.4s ease, border 0.4s ease, box-shadow 0.4s ease',
            backgroundColor: isOpen
              ? 'transparent'
              : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
            backdropFilter: isOpen ? 'none' : 'blur(12px)',
            WebkitBackdropFilter: isOpen ? 'none' : 'blur(12px)',
            border: isOpen ? '1px solid transparent' : isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.06)',
            boxShadow: isOpen ? '0 0 0 rgba(0,0,0,0)' : '0 2px 12px rgba(0,0,0,0.08)',
          }}
          whileTap={{ scale: 0.92, transition: { duration: 0.1 } }}
        >
          {/* Animated bars → X with smooth color + transform */}
          <div className="w-5 h-4 flex flex-col justify-between items-center">
            <motion.span
              className="block h-[2px] rounded-full origin-center"
              animate={isOpen
                ? { rotate: 45, y: 7, width: 20, backgroundColor: `rgb(var(--primary-500))` }
                : { rotate: 0, y: 0, width: 20, backgroundColor: isDark ? '#e2e8f0' : '#334155' }
              }
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            />
            <motion.span
              className="block h-[2px] rounded-full"
              animate={isOpen
                ? { opacity: 0, scaleX: 0, width: 14, backgroundColor: `rgb(var(--primary-500))` }
                : { opacity: 1, scaleX: 1, width: 14, backgroundColor: isDark ? '#e2e8f0' : '#334155' }
              }
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1], delay: isOpen ? 0 : 0.1 }}
            />
            <motion.span
              className="block h-[2px] rounded-full origin-center"
              animate={isOpen
                ? { rotate: -45, y: -7, width: 20, backgroundColor: `rgb(var(--primary-500))` }
                : { rotate: 0, y: 0, width: 20, backgroundColor: isDark ? '#e2e8f0' : '#334155' }
              }
              transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            />
          </div>
        </motion.div>
      </motion.button>

      {/* ── Backdrop overlay ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="md:hidden fixed inset-0"
            style={{ zIndex: 9997 }}
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(6px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            onClick={() => setIsOpen(false)}
          >
            <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Slide-over panel ── */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            className="md:hidden fixed top-0 right-0 h-full w-[80vw] max-w-[320px] mobile-menu-container overflow-hidden"
            style={{
              zIndex: 9998,
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.65)' : 'rgba(255, 255, 255, 0.65)',
              backdropFilter: 'blur(24px) saturate(190%)',
              WebkitBackdropFilter: 'blur(24px) saturate(190%)',
              borderLeft: 'none',
            }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{
              type: 'spring',
              damping: 26,
              stiffness: 200,
              mass: 0.8,
            }}
          >
            {/* Prism sheen / light refraction overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-50 dark:opacity-25"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 35%, rgba(238, 130, 238, 0.1) 48%, rgba(99, 102, 241, 0.08) 52%, rgba(6, 182, 212, 0.1) 56%, rgba(255,255,255,0) 65%, rgba(255,255,255,0.3) 100%)',
                mixBlendMode: 'overlay',
              }}
            />

            {/* Shimmering rainbow border representing light refraction at the left edge of the glass drawer */}
            <div
              className="absolute top-0 bottom-0 left-0 w-[1.5px] pointer-events-none"
              style={{
                background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.4) 0%, rgba(168, 85, 247, 0.5) 20%, rgba(236, 72, 153, 0.5) 40%, rgba(234, 179, 8, 0.4) 60%, rgba(20, 184, 166, 0.5) 80%, rgba(99, 102, 241, 0.4) 100%)',
                opacity: 0.9,
              }}
            />

            {/* Decorative accent bar */}
            <motion.div
              className="h-[3px] w-full bg-gradient-to-r from-primary-500 via-purple-500 to-primary-400 relative z-10"
              initial={{ scaleX: 0, originX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.15, duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
            />

            {/* Menu content */}
            <div className="flex flex-col h-full pt-20 pb-8 px-6 overflow-y-auto relative z-10">
              {/* Navigation links */}
              <nav className="flex-1 space-y-1">
                {navLinks.map((link, index) => {
                  const Icon = link.icon;
                  const isActive = activeSection === link.href.substring(1);
                  return (
                    <motion.a
                      key={link.name}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.href.substring(1));
                      }}
                      href={link.href}
                      className={`flex items-center gap-4 py-3.5 px-4 rounded-xl cursor-pointer transition-colors duration-200 group ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                      initial={{ opacity: 0, x: 40, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, x: 20, filter: 'blur(2px)', transition: { duration: 0.15, delay: (navLinks.length - index) * 0.02 } }}
                      transition={{ delay: 0.08 + index * 0.045, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                        isActive
                          ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/30'
                          : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-500 group-hover:text-primary-500 group-hover:bg-primary-50 dark:group-hover:bg-primary-500/10'
                      }`}>
                        <Icon size={16} />
                      </div>
                      <span className={`font-medium text-[15px] tracking-wide ${isActive ? 'text-primary-600 dark:text-primary-400' : ''}`}>
                        {link.name}
                      </span>
                      {isActive && (
                        <motion.div
                          className="ml-auto w-2 h-2 rounded-full bg-primary-500 shadow-sm shadow-primary-500/50"
                          layoutId="mobile-active-dot"
                          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        />
                      )}
                    </motion.a>
                  );
                })}
              </nav>

              {/* Bottom section: CTA + Theme toggle */}
              <motion.div
                className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, transition: { duration: 0.15 } }}
                transition={{ delay: 0.3, duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    if (!mobilePerf.disableConfetti) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = (rect.left + rect.width / 2) / window.innerWidth;
                      const y = (rect.top + rect.height / 2) / window.innerHeight;
                      fireConfetti(x, y);
                    }
                    scrollToSection('contact');
                  }}
                  href="#contact"
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-primary-500 to-purple-500 shadow-lg shadow-primary-500/20 active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <Mail size={16} />
                  Hire Me
                </a>

                <button
                  onClick={handleThemeToggle}
                  className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors duration-200 font-medium text-sm text-gray-700 dark:text-gray-300"
                >
                  {isDark ? (
                    <><Sun size={16} className="text-yellow-400" /> Light Mode {isAuto && <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300 rounded-md font-bold uppercase tracking-wider border border-primary-200 dark:border-primary-800">Auto</span>}</>
                  ) : (
                    <><Moon size={16} className="text-gray-600" /> Dark Mode {isAuto && <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300 rounded-md font-bold uppercase tracking-wider border border-primary-200 dark:border-primary-800">Auto</span>}</>
                  )}
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
