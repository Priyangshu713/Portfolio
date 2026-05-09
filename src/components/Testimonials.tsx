import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Quote, Star, Linkedin, MessageSquare, Sparkles, Maximize2 } from 'lucide-react';
import { Testimonial } from '../data/testimonials';
import { getVisibleTestimonials } from '../lib/testimonialStorage';
import ThanosText from './ThanosText';
import TestimonialModal from './TestimonialModal';

interface TestimonialsProps {
    isMusicPlaying?: boolean;
}

// Generate initials from name
const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

// Generate a consistent gradient based on name
const getGradientColor = (name: string) => {
    const colors = [
        'from-primary-400 to-purple-500',
        'from-blue-400 to-cyan-500',
        'from-green-400 to-emerald-500',
        'from-orange-400 to-red-500',
        'from-pink-400 to-rose-500',
        'from-indigo-400 to-violet-500',
    ];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
};

// Accent color for card border glow based on name
const getAccentHSL = (name: string) => {
    const hues = [170, 200, 260, 320, 30, 140];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return hues[hash % hues.length];
};

// ─── Testimonial Card ───────────────────────────────────────────────

const TestimonialCard: React.FC<{ testimonial: Testimonial; onExpand: (t: Testimonial, rect: DOMRect) => void }> = ({ testimonial, onExpand }) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const handleClick = (e: React.MouseEvent) => {
        // Don't expand if clicking LinkedIn link
        if ((e.target as HTMLElement).closest('a')) return;
        if (cardRef.current) {
            onExpand(testimonial, cardRef.current.getBoundingClientRect());
        }
    };
    const accentHue = getAccentHSL(testimonial.name);

    return (
        <motion.div
            ref={cardRef}
            className="group relative flex flex-col h-full cursor-pointer"
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={handleClick}
        >
            {/* Clickable indicator */}
            <div className="card-clickable-indicator">
                <Maximize2 size={14} className="text-gray-600 dark:text-gray-300" />
            </div>
            {/* Outer glow on hover */}
            <div
                className="absolute -inset-[2px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md"
                style={{
                    background: `linear-gradient(135deg, hsla(${accentHue}, 70%, 60%, 0.35), hsla(${accentHue + 60}, 70%, 55%, 0.2))`,
                }}
            />

            {/* Gradient border ring (visible on hover in both modes) */}
            <div
                className="absolute -inset-px rounded-2xl opacity-30 group-hover:opacity-60 transition-opacity duration-500"
                style={{
                    background: `linear-gradient(135deg, hsla(${accentHue}, 70%, 60%, 0.5), hsla(${accentHue + 40}, 60%, 55%, 0.3), transparent 70%)`,
                }}
            />

            {/* Card body — glassmorphism */}
            <div
                className="relative flex flex-col h-full rounded-2xl backdrop-blur-xl overflow-hidden shadow-sm group-hover:shadow-2xl transition-all duration-500"
                style={{
                    /* Avoid bg-white class: use inline for glass effect */
                    backgroundColor: 'var(--testimonial-card-bg)',
                    border: '1px solid var(--testimonial-card-border)',
                }}
            >

                {/* Inner top highlight (frosted glass glint) */}
                <div
                    className="absolute inset-x-0 top-0 h-24 pointer-events-none opacity-60 dark:opacity-30"
                    style={{
                        background: `linear-gradient(180deg, hsla(${accentHue}, 60%, 90%, 0.3) 0%, transparent 100%)`,
                    }}
                />

                {/* Top gradient accent line */}
                <div
                    className="h-[3px] w-full relative z-10"
                    style={{
                        background: `linear-gradient(90deg, hsla(${accentHue}, 80%, 55%, 0.9), hsla(${accentHue + 60}, 70%, 60%, 0.7), transparent)`,
                    }}
                />

                {/* Featured Badge */}
                {testimonial.featured && (
                    <div className="absolute top-5 left-5 z-20 flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-[11px] font-bold shadow-lg shadow-amber-500/25 uppercase tracking-wider">
                        <Star size={11} fill="currentColor" />
                        Featured
                    </div>
                )}

                {/* Decorative quote watermark */}
                <div className="absolute top-4 right-5 opacity-[0.04] dark:opacity-[0.06]">
                    <Quote size={56} className="text-gray-900 dark:text-white" />
                </div>

                {/* Company logo badge — top right corner */}
                {testimonial.companyLogo && (
                    <div
                        className="absolute top-4 right-24 z-20 pointer-events-none"
                    >
                        <div
                            className="w-11 h-11 md:w-12 md:h-12 rounded-xl flex items-center justify-center backdrop-blur-md shadow-lg overflow-hidden transition-transform duration-300 group-hover:scale-110"
                            style={{
                                backgroundColor: 'rgba(var(--primary-100) / 0.15)',
                                border: `1.5px solid hsla(${accentHue}, 50%, 60%, 0.3)`,
                                boxShadow: `0 4px 12px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.12)`,
                            }}
                        >
                            <img
                                src={testimonial.companyLogo}
                                alt={testimonial.company}
                                draggable={false}
                                loading="lazy"
                                className="w-7 h-7 md:w-8 md:h-8 object-contain select-none"
                                style={{
                                    opacity: testimonial.companyLogoOpacity ?? 0.9,
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.12))',
                                }}
                            />
                        </div>
                    </div>
                )}

                <div className="flex flex-col flex-1 p-6 md:p-7 relative z-10">
                    {/* Star Rating */}
                    {testimonial.rating && (
                        <div className={`flex gap-0.5 mb-4 ${testimonial.featured ? 'mt-6' : ''}`}>
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={16}
                                    className={i < testimonial.rating!
                                        ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_3px_rgba(251,191,36,0.4)]'
                                        : 'text-gray-300 dark:text-gray-600'}
                                />
                            ))}
                        </div>
                    )}

                    {/* Testimonial text */}
                    <blockquote className="text-gray-700 dark:text-gray-300 text-sm md:text-[15px] leading-relaxed mb-6 relative z-10 flex-1 italic">
                        "{testimonial.content}"
                    </blockquote>

                    {/* Separator — frosted glass divider */}
                    <div className="h-px w-full mb-5" style={{ background: `linear-gradient(90deg, transparent, hsla(${accentHue}, 40%, 60%, 0.2), transparent)` }} />

                    {/* Author */}
                    <div className="flex items-center gap-3.5">
                        {/* Avatar with ring */}
                        <div className="relative flex-shrink-0">
                            {testimonial.image ? (
                                <img
                                    src={testimonial.image}
                                    alt={testimonial.name}
                                    loading="lazy"
                                    className="w-12 h-12 rounded-full object-cover ring-2 ring-offset-2"
                                    style={{
                                        ['--tw-ring-color' as string]: `hsla(${accentHue}, 60%, 55%, 0.5)`,
                                        ['--tw-ring-offset-color' as string]: 'var(--testimonial-card-bg)',
                                    }}
                                />
                            ) : (
                                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${getGradientColor(testimonial.name)} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                                    {getInitials(testimonial.name)}
                                </div>
                            )}
                            {/* Status dot */}
                            <div
                                className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2"
                                style={{
                                    backgroundColor: `hsl(${accentHue}, 60%, 55%)`,
                                    borderColor: 'var(--testimonial-card-bg)',
                                }}
                            />
                        </div>

                        {/* Name & meta */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                                <h4 className="font-serif font-bold text-gray-900 dark:text-white text-sm truncate">{testimonial.name}</h4>
                                {testimonial.linkedIn && (
                                    <a
                                        href={testimonial.linkedIn}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-500 hover:text-blue-400 transition-colors flex-shrink-0"
                                    >
                                        <Linkedin size={14} />
                                    </a>
                                )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{testimonial.role}</p>
                            <p className="text-xs font-medium truncate" style={{ color: `hsl(${accentHue}, 55%, 50%)` }}>{testimonial.company}</p>
                        </div>

                        {/* Relationship pill */}
                        {testimonial.relationship && (
                            <span
                                className="flex-shrink-0 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-full border backdrop-blur-sm"
                                style={{
                                    color: `hsl(${accentHue}, 55%, 45%)`,
                                    backgroundColor: `hsla(${accentHue}, 60%, 55%, 0.1)`,
                                    borderColor: `hsla(${accentHue}, 60%, 55%, 0.25)`,
                                }}
                            >
                                {testimonial.relationship}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

// ─── Coming Soon State ──────────────────────────────────────────────

const ComingSoonState: React.FC<{ isMusicPlaying: boolean; onOpenModal: () => void }> = ({ isMusicPlaying, onOpenModal }) => {
    return (
        <motion.div
            className="relative text-center py-12 md:py-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(3)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-64 h-64 rounded-full bg-gradient-to-br from-primary-100/40 to-violet-100/40 blur-3xl"
                        style={{
                            left: `${20 + i * 30}%`,
                            top: `${10 + i * 20}%`,
                        }}
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.3, 0.5, 0.3],
                        }}
                        transition={{
                            duration: 4 + i,
                            repeat: Infinity,
                            repeatType: "reverse",
                        }}
                    />
                ))}
            </div>

            {/* Icon */}
            <motion.div
                className="relative inline-flex items-center justify-center w-24 h-24 md:w-32 md:h-32 mb-8 bg-gradient-to-br from-primary-100 to-violet-100 rounded-full"
                animate={{
                    scale: [1, 1.05, 1],
                    rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 4, repeat: Infinity }}
            >
                <MessageSquare className="w-10 h-10 md:w-14 md:h-14 text-primary-500" />
                <motion.div
                    className="absolute -top-2 -right-2"
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 10, -10, 0]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 fill-yellow-400" />
                </motion.div>
            </motion.div>

            {/* Title */}
            <h3 className="font-serif text-2xl md:text-4xl font-bold text-gray-900 mb-4">
                <ThanosText
                    normalText="Testimonials Coming Soon"
                    funText="People Will Say Nice Things Soon! 😄"
                    isFunMode={isMusicPlaying}
                />
            </h3>

            {/* Description */}
            <p className="text-gray-600 text-base md:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
                <ThanosText
                    normalText="I'm currently building my professional network and collecting feedback from collaborators. Check back soon to see what they have to say!"
                    funText="Still in student mode — collecting ⭐⭐⭐⭐⭐ reviews from professors, teammates, and anyone who appreciates good code! 😉"
                    isFunMode={isMusicPlaying}
                />
            </p>

            {/* Request Testimonial CTA */}
            <motion.button
                onClick={onOpenModal}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-primary-500 to-violet-500 text-white font-medium shadow-lg hover:shadow-xl transition-all mb-10 cursor-pointer"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
            >
                <Quote size={16} />
                <span>Share a Testimonial</span>
            </motion.button>

            {/* Stats Teaser */}
            <div className="flex flex-wrap justify-center gap-6 md:gap-12">
                <motion.div
                    className="text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-500 to-violet-500 bg-clip-text text-transparent mb-1">15+</div>
                    <div className="text-sm text-gray-500">Projects Delivered</div>
                </motion.div>
                <motion.div
                    className="text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-500 to-violet-500 bg-clip-text text-transparent mb-1">5+</div>
                    <div className="text-sm text-gray-500">Collaborators</div>
                </motion.div>
                <motion.div
                    className="text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-500 to-violet-500 bg-clip-text text-transparent mb-1">100%</div>
                    <div className="text-sm text-gray-500">Commitment</div>
                </motion.div>
            </div>
        </motion.div>
    );
};

// ─── Expand Panel (Comic Speech Bubble) ─────────────────────────────

const ExpandPanel: React.FC<{
    testimonial: Testimonial | null;
    originRect: DOMRect | null;
    onClose: () => void;
}> = ({ testimonial, originRect, onClose }) => {
    const [phase, setPhase] = useState<'idle' | 'opening' | 'open' | 'closing-up' | 'closing-down' | 'closing'>('idle');

    useEffect(() => {
        if (testimonial && originRect) {
            setPhase('opening');
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setPhase('open'));
            });
        } else {
            setPhase('idle');
        }
    }, [testimonial, originRect]);

    const handleClose = useCallback((direction?: 'up' | 'down') => {
        const cls = direction === 'up' ? 'closing-up' : direction === 'down' ? 'closing-down' : 'closing';
        setPhase(cls);
        setTimeout(() => {
            onClose();
            setPhase('idle');
        }, 400);
    }, [onClose]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && phase === 'open') handleClose();
        };
        const onWheel = (e: WheelEvent) => {
            if (phase === 'open') {
                // Scroll down (deltaY > 0) → bubble flies UP; scroll up → flies DOWN
                handleClose(e.deltaY > 0 ? 'up' : 'down');
            }
        };
        const onScroll = () => {
            if (phase === 'open') handleClose();
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('wheel', onWheel, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true, capture: true });
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('scroll', onScroll, true);
        };
    }, [phase, handleClose]);

    if (!testimonial || !originRect) return null;

    const accentHue = getAccentHSL(testimonial.name);
    const isVisible = phase !== 'idle';
    const isOpen = phase === 'open';
    const isClosing = phase.startsWith('closing');

    const bw = Math.min(460, window.innerWidth - 32);
    const cardCenterX = originRect.left + originRect.width / 2;
    let bubbleLeft = cardCenterX - bw / 2;
    bubbleLeft = Math.max(16, Math.min(bubbleLeft, window.innerWidth - bw - 16));
    const tailLeft = Math.max(30, Math.min(cardCenterX - bubbleLeft, bw - 30));

    // Always center vertically on screen
    const bubbleTop = Math.max(32, (window.innerHeight / 2) - 200);
    const bubbleStyle: React.CSSProperties = {
        top: bubbleTop,
        left: bubbleLeft,
        width: bw,
        ['--bubble-origin' as string]: `${tailLeft}px ${originRect.top > bubbleTop ? 'bottom' : 'top'}`,
    };
    // Tail points toward the card
    const tailPointsDown = originRect.top > bubbleTop;

    const isDark = document.documentElement.classList.contains('dark');
    const tailFill = isDark ? '#1e293b' : '#ffffff';
    const tailStroke = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';

    return isVisible ? (
        <>
            <div
                className={`testimonial-expand-backdrop ${isOpen ? 'active' : ''}`}
                onClick={() => handleClose()}
                style={isClosing ? { background: 'rgba(0,0,0,0)' } : undefined}
            />
            <div
                className={`testimonial-expand-panel ${isOpen ? 'active' : ''} ${phase.startsWith('closing') ? phase : ''}`}
                style={bubbleStyle}
            >
                <div
                    className="speech-bubble-tail"
                    style={tailPointsDown
                        ? { bottom: -20, left: tailLeft - 14 }
                        : { top: -20, left: tailLeft - 14, transform: 'scaleY(-1)' }
                    }
                >
                    <svg viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14 22L2 0H26L14 22Z" fill={tailFill} stroke={tailStroke} strokeWidth="1" />
                    </svg>
                </div>

                <div className="expand-panel-inner">
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b" style={{ borderColor: 'var(--testimonial-card-border)' }}>
                        <button className="expand-close-btn" onClick={() => handleClose()} aria-label="Close" />
                        <div className="w-3 h-3 rounded-full bg-yellow-400 opacity-60" />
                        <div className="w-3 h-3 rounded-full bg-green-400 opacity-60" />
                        <span className="ml-2 text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate flex-1">
                            {testimonial.name} — Testimonial
                        </span>
                        {testimonial.companyLogo && (
                            <div
                                className="w-7 h-7 rounded-md flex items-center justify-center backdrop-blur-sm overflow-hidden flex-shrink-0"
                                style={{
                                    backgroundColor: `hsla(${accentHue}, 40%, 60%, 0.1)`,
                                    border: `1px solid hsla(${accentHue}, 50%, 60%, 0.2)`,
                                }}
                            >
                                <img
                                    src={testimonial.companyLogo}
                                    alt={testimonial.company}
                                    className="w-4 h-4 object-contain"
                                    style={{ opacity: testimonial.companyLogoOpacity ?? 0.7 }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="p-5 md:p-6 flex flex-col gap-4">
                        <div className="h-[3px] w-12 rounded-full" style={{ background: `linear-gradient(90deg, hsl(${accentHue}, 80%, 55%), hsl(${accentHue + 60}, 70%, 60%))` }} />

                        {testimonial.rating && (
                            <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={15} className={i < testimonial.rating! ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'} />
                                ))}
                            </div>
                        )}

                        <blockquote className="text-gray-700 dark:text-gray-200 text-sm md:text-[15px] leading-relaxed italic">
                            <Quote size={16} className="inline-block mr-1.5 -mt-0.5 opacity-30" />
                            {testimonial.content}
                        </blockquote>

                        <div className="h-px w-full" style={{ background: `linear-gradient(90deg, transparent, hsla(${accentHue}, 40%, 60%, 0.25), transparent)` }} />

                        <div className="flex items-center gap-3">
                            {testimonial.image ? (
                                <img src={testimonial.image} alt={testimonial.name} className="w-11 h-11 rounded-full object-cover ring-2" style={{ ['--tw-ring-color' as string]: `hsla(${accentHue}, 60%, 55%, 0.5)` }} />
                            ) : (
                                <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getGradientColor(testimonial.name)} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                                    {getInitials(testimonial.name)}
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <h4 className="font-serif font-bold text-gray-900 dark:text-white text-sm">{testimonial.name}</h4>
                                    {testimonial.linkedIn && (
                                        <a href={testimonial.linkedIn} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-400">
                                            <Linkedin size={13} />
                                        </a>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{testimonial.role}</p>
                                <p className="text-xs font-medium" style={{ color: `hsl(${accentHue}, 55%, 50%)` }}>{testimonial.company}</p>
                            </div>
                            {testimonial.relationship && (
                                <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-full border" style={{
                                    color: `hsl(${accentHue}, 55%, 45%)`,
                                    backgroundColor: `hsla(${accentHue}, 60%, 55%, 0.1)`,
                                    borderColor: `hsla(${accentHue}, 60%, 55%, 0.25)`,
                                }}>
                                    {testimonial.relationship}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    ) : null;
};

// ─── Testimonials Section ───────────────────────────────────────────

const Testimonials: React.FC<TestimonialsProps> = ({ isMusicPlaying = false }) => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
    const [titleRef, titleInView] = useInView({ triggerOnce: true, threshold: 0.5 });
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [expandedTestimonial, setExpandedTestimonial] = useState<Testimonial | null>(null);
    const [expandOrigin, setExpandOrigin] = useState<DOMRect | null>(null);

    const handleExpand = useCallback((t: Testimonial, rect: DOMRect) => {
        setExpandedTestimonial(t);
        setExpandOrigin(rect);
    }, []);

    const handleExpandClose = useCallback(() => {
        setExpandedTestimonial(null);
        setExpandOrigin(null);
    }, []);

    // Load testimonials from storage
    useEffect(() => {
        const load = async () => {
            const data = await getVisibleTestimonials();
            setTestimonials(data);
        };
        load();
    }, []);

    // Sort testimonials: featured ones first
    const sortedTestimonials = [...testimonials].sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
    });

    // Ensure we have enough items to loop seamlessly
    const getDuplicatedTestimonials = () => {
        if (sortedTestimonials.length === 0) return [];
        // Duplicate testimonials to create a seamless loop for the marquee effect
        return [...sortedTestimonials, ...sortedTestimonials, ...sortedTestimonials];
    };

    const marqueeItems = getDuplicatedTestimonials();

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { type: "spring", stiffness: 100, damping: 20 }
        }
    };

    return (
        <>
        <section id="testimonials" className="section py-16 md:py-24 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-primary-100 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-20 blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-100 rounded-full translate-x-1/2 translate-y-1/2 opacity-20 blur-3xl"></div>

            <motion.div
                    ref={ref}
                initial="hidden"
                animate={inView ? "visible" : "hidden"}
                className="relative z-10 max-w-6xl mx-auto px-4"
            >
                {/* Section Header */}
                <motion.div variants={itemVariants} className="text-center mb-12 md:mb-16">
                    <h2
                        ref={titleRef}
                        className={`text-3xl md:text-5xl font-serif font-bold mb-4 relative inline-block section-title ${titleInView ? 'animate-underline' : ''}`}
                    >
                        <ThanosText
                            normalText="What People Say"
                            funText="The Hype Section 🔥"
                            isFunMode={isMusicPlaying}
                        />
                    </h2>
                    <p className="text-gray-600 max-w-2xl mx-auto mt-4 md:mt-6 text-sm md:text-lg">
                        <ThanosText
                            normalText="Hear from colleagues, mentors, and collaborators about their experience working with me."
                            funText="Don't just take MY word for it — here's what the cool people have to say! 😎"
                            isFunMode={isMusicPlaying}
                        />
                    </p>
                </motion.div>

                {/* Testimonials or Coming Soon */}
                {testimonials.length > 0 ? (
                        <motion.div variants={itemVariants} className="relative w-full">
                            {/* Continuous Marquee Slider */}
                            <div className="w-full overflow-hidden relative py-8 -mx-4 px-4 sm:mx-0 sm:px-0">
                                {/* Fading edges */}
                                <div className="absolute top-0 left-0 w-20 md:w-40 h-full bg-gradient-to-r from-gray-50 dark:from-gray-950 to-transparent z-10 pointer-events-none"></div>
                                <div className="absolute top-0 right-0 w-20 md:w-40 h-full bg-gradient-to-l from-gray-50 dark:from-gray-950 to-transparent z-10 pointer-events-none"></div>

                                <div 
                                    className={`flex gap-6 md:gap-8 items-stretch py-4 w-max animate-marquee hover:[animation-play-state:paused] ${expandedTestimonial ? 'marquee-frozen' : ''}`}
                                >
                                    {marqueeItems.map((testimonial: Testimonial, idx: number) => (
                                        <div key={`${testimonial.id}-${idx}`} className="w-[320px] md:w-[420px] flex-shrink-0">
                                            <TestimonialCard
                                                testimonial={testimonial}
                                                onExpand={handleExpand}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Request Testimonial CTA */}
                            <div className="mt-8 text-center relative z-20">
                                <motion.button
                                    onClick={() => setIsModalOpen(true)}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-primary-500 to-violet-500 text-white font-medium shadow-lg hover:shadow-xl transition-all cursor-pointer"
                                    whileHover={{ y: -2, scale: 1.03 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <Quote size={16} />
                                    <span>Share a Testimonial</span>
                                </motion.button>
                            </div>
                    </motion.div>
                ) : (
                            <ComingSoonState isMusicPlaying={isMusicPlaying} onOpenModal={() => setIsModalOpen(true)} />
                )}
            </motion.div>
        </section>

            {/* Testimonial Submission Modal */}
            <TestimonialModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

            {/* macOS-style Expand Panel */}
            <ExpandPanel
                testimonial={expandedTestimonial}
                originRect={expandOrigin}
                onClose={handleExpandClose}
            />
        </>
    );
};

export default Testimonials;
