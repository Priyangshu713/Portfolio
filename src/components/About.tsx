import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Award, BookOpen, GraduationCap, X, MousePointerClick } from 'lucide-react';
import { getStoryItems, StoryItem } from '../lib/storyStorage';
import { getAboutStats, AboutStat } from '../lib/statsStorage';
import ThanosText from './ThanosText';

// ─── Types (module-level) ───────────────────────────────────────────

interface AboutProps {
  isMusicPlaying?: boolean;
}

type Tab = 'journey' | 'courses' | 'achievements';

/** Unified shape for all timeline items across Journey / Courses / Achievements. */
interface StoryDisplayItem {
  title: string;
  subtitle: string; // "company" for journey, "platform" for courses/achievements
  year: string;
  description: string;
  icon: StoryItem['icon']; // store key string, render at render-time
  certificate?: string;
}

// ─── Certificate Image Assets ───────────────────────────────────────

interface CertificateImageAsset {
  src: string;
  preview?: string;
  width?: number;
  height?: number;
}

const certificateAsset = (name: string, width: number, height: number): CertificateImageAsset => ({
  src: `/certificates/optimized/${name}.jpg`,
  preview: `/certificates/previews/${name}.jpg`,
  width,
  height,
});

const CERTIFICATE_IMAGE_ASSETS: Record<string, CertificateImageAsset> = {
  '/certificates/12th_certificate.jpg': certificateAsset('12th-certificate', 1400, 2199),
  '/certificates/HUL_english_it.jpg': certificateAsset('hul-english-it', 1400, 980),
  '/certificates/I_traning.jpg': certificateAsset('industrial-training', 1400, 1001),
  '/certificates/internship.jpg': certificateAsset('internship', 1400, 970),
  '/certificates/NSS.jpg': certificateAsset('nss', 1400, 931),
  'https://udemy-certificate.s3.amazonaws.com/image/UC-0abe1558-04db-43e8-9f10-18031f915aab.jpg': certificateAsset('udemy-data-analyst', 1400, 1041),
  'https://udemy-certificate.s3.amazonaws.com/image/UC-f6159429-2487-4508-a84f-2dc6e10ad97d.jpg': certificateAsset('udemy-machine-learning', 1400, 1041),
  'https://udemy-certificate.s3.amazonaws.com/image/UC-69b0face-5d3f-4762-862c-ccf536422250.jpg': certificateAsset('udemy-python-bootcamp', 1400, 1041),
  'https://dtmvamahs40ux.cloudfront.net/ComplementaryCourseCertificate/3008596/original/Priyangshu_Dutta20230728-69-1eqt5v5.jpg': certificateAsset('great-learning-python', 1400, 966),
};

const getCertificateLookupKey = (imageUrl: string) => {
  const trimmedUrl = imageUrl.trim();

  if (!trimmedUrl) return trimmedUrl;

  try {
    const baseOrigin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
    const parsedUrl = new URL(trimmedUrl, baseOrigin);

    if (parsedUrl.origin === baseOrigin) {
      return parsedUrl.pathname;
    }

    return `${parsedUrl.origin}${parsedUrl.pathname}`;
  } catch {
    return trimmedUrl.split('?')[0];
  }
};

const resolveCertificateImage = (imageUrl: string): CertificateImageAsset => {
  const lookupKey = getCertificateLookupKey(imageUrl);
  return CERTIFICATE_IMAGE_ASSETS[lookupKey] || { src: imageUrl };
};

// ─── Image Prefetch — GC-safe (fix #4) ─────────────────────────────

const prefetchImageRefs = new Set<HTMLImageElement>();

const warmImageCache = (src: string) => {
  const image = new Image();
  image.decoding = 'async';
  image.onload = image.onerror = () => prefetchImageRefs.delete(image);
  image.src = src;
  prefetchImageRefs.add(image);
};

// ─── Icon Factory (fix #5 / #7) ─────────────────────────────────────

const IconComponents: Record<StoryItem['icon'], React.FC<{ className?: string }>> = {
  book: BookOpen,
  award: Award,
  graduation: GraduationCap,
};

const renderStoryIcon = (iconKey: string) => {
  const Icon = IconComponents[iconKey as StoryItem['icon']] || BookOpen;
  return <Icon className="w-6 h-6 text-primary-500" />;
};

// ─── Animation Variants ─────────────────────────────────────────────

const timelineVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut', when: 'beforeChildren', staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.4, ease: 'easeIn' } },
};

// ─── Certificate Modal (fix #1 — module-level, not inside About) ────

const CertificateModal = ({ imageUrl, onClose }: { imageUrl: string; onClose: () => void }) => {
  const imageAsset = React.useMemo(() => resolveCertificateImage(imageUrl), [imageUrl]);
  const [displaySrc, setDisplaySrc] = React.useState(imageAsset.src);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [previewFailed, setPreviewFailed] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);
  const [revealProgress, setRevealProgress] = React.useState(0);
  const [naturalWidth, setNaturalWidth] = React.useState<number | null>(null);
  const [naturalHeight, setNaturalHeight] = React.useState<number | null>(null);

  const isPending = imageUrl === 'pending';
  const previewSrc = previewFailed ? undefined : imageAsset.preview;

  const activeWidth = imageAsset.width || naturalWidth;
  const activeHeight = imageAsset.height || naturalHeight;

  const frameStyle: React.CSSProperties = activeWidth && activeHeight
    ? {
      aspectRatio: `${activeWidth} / ${activeHeight}`,
      maxWidth: `min(100%, ${(80 * activeWidth / activeHeight).toFixed(2)}vh)`,
      width: '100%',
    }
    : {
      minHeight: previewSrc ? '220px' : '320px',
      width: '100%',
    };

  // Reset state when image source changes
  React.useEffect(() => {
    setDisplaySrc(imageAsset.src);
    setIsLoaded(false);
    setPreviewFailed(false);
    setHasError(false);
    setRevealProgress(0);
    setNaturalWidth(null);
    setNaturalHeight(null);
  }, [imageAsset.src]);

  // Escape key handler (fix #3)
  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // Smooth top-to-bottom reveal animation when image loads
  React.useEffect(() => {
    if (!isLoaded) return;

    let start: number | null = null;
    let rafId: number;
    const duration = 800; // ms for the sweep

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setRevealProgress(eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [isLoaded]);

  // Compute reveal clip & blur based on progress
  const revealClip = `inset(0 0 ${(1 - revealProgress) * 100}% 0)`;
  const revealBlur = revealProgress < 0.3
    ? `blur(${(1 - revealProgress / 0.3) * 8}px)`
    : 'blur(0px)';

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`relative w-[90%] max-w-5xl rounded-2xl ${isPending ? 'overflow-hidden bg-white shadow-2xl' : 'overflow-visible bg-transparent'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {isPending && (
          <button
            className="absolute top-3 right-3 z-50 w-10 h-10 bg-gray-950/75 rounded-full flex items-center justify-center text-white hover:bg-primary-500 transition-colors shadow-lg backdrop-blur-sm"
            onClick={onClose}
            aria-label="Close certificate preview"
          >
            <X size={20} />
          </button>
        )}

        {isPending ? (
          /* Pending certificate — humorous message */
          <motion.div
            className="p-8 md:p-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center"
            >
              <Award className="w-12 h-12 text-primary-500" />
            </motion.div>

            <motion.h3
              className="font-serif text-2xl md:text-3xl font-bold text-gray-800 mb-4"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              📜 Certificate Loading...
            </motion.h3>

            <motion.p
              className="text-gray-600 text-lg leading-relaxed mb-4 max-w-md mx-auto"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              This one's still <span className="font-semibold text-primary-500">in the works</span> —
              coming soon!
            </motion.p>

            <motion.p
              className="text-gray-500 text-base italic"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              But don't let that stop you — my skills are
              <span className="font-medium text-primary-500"> already certified by real projects</span> 😉
            </motion.p>

            <motion.div
              className="mt-8 flex justify-center gap-4"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <button
                onClick={onClose}
                className="btn btn-primary px-6 py-3 rounded-full"
              >
                ← Go Back
              </button>
            </motion.div>
          </motion.div>
        ) : (
          /* Regular certificate image — ChatGPT-style progressive reveal */
          <div
            className="relative mx-auto overflow-hidden rounded-2xl bg-gray-900 shadow-2xl ring-1 ring-white/10"
            style={frameStyle}
          >
            <button
              className="absolute top-3 right-3 z-50 w-10 h-10 bg-gray-950/75 rounded-full flex items-center justify-center text-white hover:bg-primary-500 transition-colors shadow-lg backdrop-blur-sm"
              onClick={onClose}
              aria-label="Close certificate preview"
            >
              <X size={20} />
            </button>

            {/* Layer 1: Blurred preview — loads instantly (~1KB), always visible as base */}
            {previewSrc ? (
              <img
                key={`preview-${previewSrc}`}
                src={previewSrc}
                alt=""
                aria-hidden="true"
                onError={() => setPreviewFailed(true)}
                className="absolute inset-0 h-full w-full rounded-2xl object-cover"
                style={{
                  filter: 'blur(20px)',
                  transform: 'scale(1.08)',
                  opacity: revealProgress >= 1 ? 0 : 1,
                  transition: 'opacity 0.4s ease-out',
                }}
              />
            ) : (
              <div className={`absolute inset-0 bg-gradient-to-b from-gray-800 via-gray-700 to-gray-800 flex items-center justify-center transition-opacity duration-300 ${isLoaded && revealProgress >= 1 ? 'opacity-0' : 'opacity-100'}`}>
                <div className="w-16 h-16 border-4 border-primary-200/30 border-t-primary-500 rounded-full animate-spin" />
              </div>
            )}

            {/* Layer 2: Scanline / generation sweep effect */}
            {(!isLoaded || (isLoaded && revealProgress < 1)) && !hasError && (
              <div
                className="absolute inset-x-0 z-30 pointer-events-none"
                style={{
                  top: isLoaded ? `${revealProgress * 100}%` : undefined,
                  height: '4px',
                  background: 'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.6) 20%, rgba(168,85,247,0.9) 50%, rgba(99,102,241,0.6) 80%, transparent 100%)',
                  boxShadow: '0 0 20px 8px rgba(139,92,246,0.3), 0 0 60px 20px rgba(139,92,246,0.15)',
                  animation: !isLoaded ? 'certificateScanline 1.8s ease-in-out infinite' : undefined,
                  transition: isLoaded ? 'top 0.05s linear' : undefined,
                }}
              />
            )}

            {/* Layer 3: Full-res image — revealed top-to-bottom via clip-path */}
            {hasError ? (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-900 px-8 text-center text-sm text-gray-400">
                Certificate image could not be loaded.
              </div>
            ) : (
              <img
                key={`full-${displaySrc}`}
                src={displaySrc}
                alt="Certificate"
                loading="eager"
                decoding="async"
                onLoad={(e) => {
                  setNaturalWidth(e.currentTarget.naturalWidth);
                  setNaturalHeight(e.currentTarget.naturalHeight);
                  setIsLoaded(true);
                }}
                onError={() => {
                  if (displaySrc !== imageUrl) {
                    setDisplaySrc(imageUrl);
                    setIsLoaded(false);
                    return;
                  }
                  setHasError(true);
                }}
                className="absolute inset-0 z-10 h-full w-full rounded-2xl object-cover"
                style={{
                  clipPath: isLoaded ? revealClip : 'inset(0 0 100% 0)',
                  filter: revealBlur,
                  transition: 'filter 0.15s ease-out',
                  willChange: 'clip-path, filter',
                }}
              />
            )}

            {/* Layer 4: Subtle noise/grain overlay for AI generation aesthetic */}
            {(!isLoaded || revealProgress < 1) && !hasError && (
              <div
                className="absolute inset-0 z-20 pointer-events-none rounded-2xl"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`,
                  opacity: 1 - revealProgress,
                  transition: 'opacity 0.3s ease-out',
                }}
              />
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

// ─── Timeline Item (fix #8 — shared, extracted) ─────────────────────

interface TimelineItemProps {
  item: StoryDisplayItem;
  index: number;
  isExpanded: boolean;
  collapsedCount: number;
  onItemClick: (certificate: string) => void;
}

const TimelineItem: React.FC<TimelineItemProps> = ({ item, index, isExpanded, collapsedCount, onItemClick }) => {
  const isVisible = isExpanded || index < collapsedCount;
  const staggerDelay = index >= collapsedCount && isExpanded ? (index - collapsedCount) * 0.15 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: isVisible ? 1 : 0,
        y: 0,
      }}
      transition={{
        duration: 0.5,
        delay: staggerDelay,
        ease: [0.19, 1, 0.22, 1],
      }}
      className="relative pl-10 pr-4 py-2 cursor-pointer"
      /* fix #13 — use visibility + height instead of non-animatable display */
      style={{
        visibility: isVisible ? 'visible' : 'hidden',
        height: isVisible ? 'auto' : 0,
        marginTop: isVisible ? undefined : 0,
        marginBottom: isVisible ? undefined : 0,
        paddingTop: isVisible ? undefined : 0,
        paddingBottom: isVisible ? undefined : 0,
        overflow: 'hidden',
      }}
      onClick={() => {
        /* fix #6 — guard against empty / undefined certificates */
        if (item.certificate) {
          onItemClick(item.certificate);
        }
      }}
    >
      {/* Timeline dot */}
      <motion.div
        className="absolute left-0 top-3 flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-md z-10"
        initial={{ scale: 0 }}
        animate={{ scale: isVisible ? 1 : 0 }}
        transition={{
          duration: 0.4,
          delay: staggerDelay + 0.1,
          type: "spring",
          stiffness: 200,
        }}
      >
        {/* fix #7 — render icon at render-time from key */}
        {renderStoryIcon(item.icon)}
      </motion.div>

      <div className="glass-card p-5 transition-all duration-300 transform hover:-translate-y-1 relative">
        <span className="text-sm text-primary-500 font-medium">{item.year}</span>
        <h4 className="font-serif text-lg font-bold mt-1">{item.title}</h4>
        <p className="text-gray-600 text-sm">{item.subtitle}</p>
        <p className="text-gray-700 mt-2 text-sm">{item.description}</p>
        {/* Only show click icon when there's a certificate to view */}
        {item.certificate && (
          <div className="absolute top-3 right-3 text-primary-500">
            <MousePointerClick size={18} className="animate-pulse" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ─── Timeline Content (fix #8 — shared inner content) ───────────────

interface TimelineContentProps {
  items: StoryDisplayItem[];
  isExpanded: boolean;
  collapsedCount: number;
  onItemClick: (certificate: string) => void;
}

const TimelineContent: React.FC<TimelineContentProps> = ({ items, isExpanded, collapsedCount, onItemClick }) => (
  <>
    {/* Animated vertical line */}
    <motion.div
      className="absolute left-5 top-0 w-0.5 bg-gradient-to-b from-primary-300 to-primary-200 -translate-x-1/2 origin-top"
      initial={{ height: 0 }}
      animate={{ height: "calc(100% - 2rem)" }}
      transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
    />

    {/* Items container with animated height */}
    <motion.div
      className="space-y-8 overflow-hidden pb-4"
      initial={false}
      animate={{ maxHeight: isExpanded ? 3000 : collapsedCount * 240 }}
      transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
    >
      {items.map((item, index) => (
        <TimelineItem
          key={item.title}
          item={item}
          index={index}
          isExpanded={isExpanded}
          collapsedCount={collapsedCount}
          onItemClick={onItemClick}
        />
      ))}
    </motion.div>
  </>
);

// ─── Tab config ─────────────────────────────────────────────────────

const TAB_CONFIG: { key: Tab; label: string }[] = [
  { key: 'journey', label: 'My Journey' },
  { key: 'courses', label: 'Courses' },
  { key: 'achievements', label: 'Achievements' },
];

// ─── About Component ────────────────────────────────────────────────

const About: React.FC<AboutProps> = ({ isMusicPlaying = false }) => {
  /* fix #2 — triggerOnce: true prevents jarring re-animation on scroll */
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [titleRef, titleInView] = useInView({ triggerOnce: true, threshold: 0.5 });

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('journey');
  const [isExpanded, setIsExpanded] = useState(false);
  const [aboutStats, setAboutStats] = useState<{ value: string; label: string }[]>([
    { value: '3+', label: 'Years Coding' },
    { value: '15+', label: 'Projects Completed' },
    { value: '5+', label: 'Hackathons' },
    { value: '8.0', label: 'CGPA' },
  ]);

  useEffect(() => {
    getAboutStats().then((stats: AboutStat[]) => {
      if (stats.length > 0) {
        setAboutStats(stats.map(s => ({ value: s.value, label: s.label })));
      }
    });
  }, []);

  // Number of items to show when collapsed
  const COLLAPSED_COUNT = 3;

  // Note: Scroll-based class toggling is handled by useScrollAnimations hook
  // The redundant scroll handler that was here has been removed for mobile performance

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.19, 1, 0.22, 1] } },
    exit: { opacity: 0, y: -10, scale: 0.95, transition: { duration: 0.3, ease: 'easeIn' } },
  };

  /* fix #11 — unified state instead of 3 separate useState calls */
  const [storyData, setStoryData] = useState<Record<Tab, StoryDisplayItem[]>>({
    journey: [],
    courses: [],
    achievements: [],
  });

  useEffect(() => {
    const loadStoryData = async () => {
      const [journey, courses, achievements] = await Promise.all([
        getStoryItems('journey'),
        getStoryItems('course'),
        getStoryItems('achievement'),
      ]);

      setStoryData({
        journey: journey.map((item: StoryItem) => ({
          title: item.title,
          subtitle: item.subtitle,
          year: item.year,
          description: item.description,
          icon: item.icon,
          certificate: item.certificate || 'pending',
        })),
        courses: courses.map((item: StoryItem) => ({
          title: item.title,
          subtitle: item.subtitle,
          year: item.year,
          description: item.description,
          icon: item.icon,
          certificate: item.certificate || undefined,
        })),
        achievements: achievements.map((item: StoryItem) => ({
          title: item.title,
          subtitle: item.subtitle,
          year: item.year,
          description: item.description,
          icon: item.icon,
          certificate: item.certificate || undefined,
        })),
      });
    };

    loadStoryData();
  }, []);

  // Prefetch only small preview images when the section scrolls into view
  // Full-size certificate images are loaded on-demand when the modal opens
  useEffect(() => {
    if (!inView) return; // Don't prefetch until section is visible

    const allItems = [...storyData.journey, ...storyData.courses, ...storyData.achievements];
    const certificates = allItems
      .map(item => item.certificate)
      .filter((cert): cert is string => Boolean(cert) && cert !== 'pending');

    const previewUrls = new Set<string>();
    certificates.forEach(certificate => {
      const asset = resolveCertificateImage(certificate);
      if (asset.preview) {
        previewUrls.add(asset.preview);
      }
    });

    previewUrls.forEach(warmImageCache);
  }, [storyData, inView]);

  /* fix #15 — lock body scroll when modal is open */
  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [modalOpen]);

  const handleItemClick = useCallback((certificate: string) => {
    setSelectedCertificate(certificate);
    setModalOpen(true);
  }, []);

  const currentItems = storyData[activeTab];
  const hasMore = currentItems.length > COLLAPSED_COUNT;

  return (
    <section id="about" className="section bg-gray-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100 rounded-full -translate-y-1/2 translate-x-1/2 opacity-20 blur-3xl"></div>
      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="relative z-10"
      >
        <motion.h2
          ref={titleRef}
          variants={itemVariants}
          className={`section-title ${titleInView ? 'animate-underline' : ''}`}
        >
          <ThanosText
            normalText="My Story"
            funText="Let Me Tell You Something... 🤫"
            isFunMode={isMusicPlaying}
          />
        </motion.h2>

        {/* Personal Hook Quote Card */}
        <motion.div
          variants={itemVariants}
          className="mb-12 relative"
        >
          <div className="relative card p-8 md:p-10 overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-200/30 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-200/30 rounded-full -translate-x-1/2 translate-y-1/2 blur-2xl"></div>

            {/* Quote mark */}
            <div className="absolute top-4 left-6 text-6xl text-primary-200 font-serif leading-none">"</div>

            <div className="relative z-10">
              <p className="text-xl md:text-2xl font-serif text-gray-800 leading-relaxed mb-4 pl-8">
                <ThanosText
                  normalText="I don't just analyze data — I find the story it's trying to tell. While others see spreadsheets, I see decisions waiting to be made."
                  funText="Everyone's got Python on their resume. But how many can actually make data TALK? That's my superpower — turning boring numbers into 'Aha!' moments. 🎯"
                  isFunMode={isMusicPlaying}
                />
              </p>
              <div className="flex items-center gap-4 pl-8">
                <div className="w-12 h-0.5 bg-primary-400"></div>
                <span className="text-primary-600 font-medium">
                  <ThanosText
                    normalText="Data Analyst with a Developer's Edge"
                    funText="Your Future Hire 😉"
                    isFunMode={isMusicPlaying}
                  />
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          <motion.div variants={itemVariants}>
            <p className="text-gray-700 mb-6 leading-relaxed">
              <ThanosText
                normalText="It started with a SIMPLE QUESTION: 'Why do businesses fail when they have all the data?' That curiosity led me — Priyangshu Dutta, a Computer Science student — on a mission to BRIDGE THE GAP between raw numbers and REAL decisions."
                funText="Okay, real talk — you've probably seen a hundred portfolios today, right? 😅 But here's why you should keep scrolling: I'm not just another CS student. I'm the one who actually GETS IT. I see what others miss in data."
                isFunMode={isMusicPlaying}
              />
            </p>
            <p className="text-gray-700 mb-6 leading-relaxed">
              <ThanosText
                normalText="While others see spreadsheets, I see STORIES. With Python and SQL as my tools, I've helped turn CONFUSING data into CLEAR roadmaps. One project alone identified ₹2L in potential savings — just from patterns no one else noticed."
                funText="Look, I know you're thinking 'Can this person actually DELIVER?' 🤔 Here's your answer: YES. I've already found hidden money for companies, built dashboards people actually USE, and I'm just getting started. Imagine what I could do for YOUR team!"
                isFunMode={isMusicPlaying}
              />
            </p>
            <p className="text-gray-700 mb-6 leading-relaxed">
              <ThanosText
                normalText="Beyond academics, I've competed in HACKATHONS, contributed to OPEN-SOURCE projects, and mentored peers — because the best insights come from diverse experiences. LEARNING never stops here."
                funText="By the way, I'm not just book-smart 📚 I've been in the trenches — hackathons, open source, mentoring newbies. You know what that means? I can handle pressure, tight deadlines, AND difficult stakeholders. Pretty useful, huh? 💪"
                isFunMode={isMusicPlaying}
              />
            </p>

            <motion.div
              className="grid grid-cols-2 gap-4 mt-8"
              variants={itemVariants}
            >
              {aboutStats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  className="group relative"
                  style={{ transitionDelay: `${(idx + 1) * 0.1}s` }}
                  whileHover={{ y: -4, scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  {/* Card */}
                  <div className="relative overflow-hidden rounded-xl border border-black/[0.06] dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.05] backdrop-blur-md p-5 shadow-sm transition-shadow duration-300 group-hover:shadow-xl group-hover:shadow-primary-500/10 dark:group-hover:shadow-primary-500/20">
                    {/* Gradient accent bar */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-purple-500 opacity-80 group-hover:opacity-100 transition-opacity" />

                    {/* Decorative gradient orb */}
                    <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br from-primary-400/20 to-purple-400/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {/* Value */}
                    <h3 className="relative font-serif text-3xl md:text-4xl font-extrabold bg-gradient-to-br from-primary-400 to-primary-600 bg-clip-text text-transparent mb-1 tracking-tight">
                      {stat.value}
                    </h3>

                    {/* Label */}
                    <p className="relative text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {stat.label}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div variants={itemVariants}>
            {/* Tab headers */}
            <div className="flex items-center mb-6 space-x-4">
              {TAB_CONFIG.map(tab => (
                <h3
                  key={tab.key}
                  onClick={() => { setActiveTab(tab.key); setIsExpanded(false); }}
                  className={`font-serif text-2xl font-bold cursor-pointer transition-colors ${activeTab === tab.key ? 'text-primary-600' : 'text-gray-400'}`}
                >
                  {tab.label}
                </h3>
              ))}
            </div>

            <div className="relative md:min-h-[24rem]">
              {/* fix #8 — single shared TimelineContent replaces 3 copy-pasted blocks */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  variants={timelineVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="relative"
                >
                  <TimelineContent
                    items={currentItems}
                    isExpanded={isExpanded}
                    collapsedCount={COLLAPSED_COUNT}
                    onItemClick={handleItemClick}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Show More/Less Button */}
              {hasMore && (
                <motion.div
                  className="flex justify-end mt-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="group inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-400 text-white text-sm font-medium rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
                  >
                    <span>{isExpanded ? 'Show Less' : `Show ${currentItems.length - COLLAPSED_COUNT} More`}</span>
                    <motion.svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </motion.svg>
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
      {modalOpen && selectedCertificate && (
        <CertificateModal imageUrl={selectedCertificate} onClose={() => setModalOpen(false)} />
      )}
    </section>
  );
};

export default About;
