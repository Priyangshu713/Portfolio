import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Quote, Star, Linkedin, MessageSquare, Sparkles, X } from 'lucide-react';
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

const TestimonialCard: React.FC<{ testimonial: Testimonial; onClick?: () => void }> = ({ testimonial, onClick }) => {
    const accentHue = getAccentHSL(testimonial.name);

    return (
        <motion.div
            className="group relative flex flex-col h-full cursor-pointer"
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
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

// ─── Expanded Testimonial Overlay ────────────────────────────────────

const ExpandedTestimonial: React.FC<{ testimonial: Testimonial; onClose: () => void }> = ({ testimonial, onClose }) => {
    const accentHue = getAccentHSL(testimonial.name);

    // Close on Escape key
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-md" onClick={onClose} />

            {/* Card */}
            <motion.div
                className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl backdrop-blur-2xl shadow-2xl will-change-transform"
                style={{
                    backgroundColor: 'var(--modal-glass-bg)',
                    border: '1px solid var(--modal-glass-border)',
                }}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
                {/* Accent line */}
                <div
                    className="h-[3px] w-full rounded-t-2xl"
                    style={{ background: `linear-gradient(90deg, hsla(${accentHue}, 80%, 55%, 0.9), hsla(${accentHue + 60}, 70%, 60%, 0.7), transparent)` }}
                />

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-30 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-all"
                >
                    <X size={20} />
                </button>

                <div className="p-6 sm:p-8">
                    {/* Featured badge */}
                    {testimonial.featured && (
                        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-[11px] font-bold shadow-lg shadow-amber-500/25 uppercase tracking-wider mb-4">
                            <Star size={11} fill="currentColor" />
                            Featured
                        </div>
                    )}

                    {/* Stars */}
                    {testimonial.rating && (
                        <div className="flex gap-1 mb-5">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={20}
                                    className={i < testimonial.rating!
                                        ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]'
                                        : 'text-gray-300 dark:text-gray-600'}
                                />
                            ))}
                        </div>
                    )}

                    {/* Quote icon */}
                    <Quote size={32} className="mb-3 opacity-20 dark:opacity-30" style={{ color: `hsl(${accentHue}, 60%, 55%)` }} />

                    {/* Full testimonial text */}
                    <blockquote className="text-gray-800 dark:text-gray-200 text-base sm:text-lg leading-relaxed mb-8 italic">
                        "{testimonial.content}"
                    </blockquote>

                    {/* Divider */}
                    <div className="h-px w-full mb-6" style={{ background: `linear-gradient(90deg, transparent, hsla(${accentHue}, 40%, 60%, 0.25), transparent)` }} />

                    {/* Author section */}
                    <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                            {testimonial.image ? (
                                <img
                                    src={testimonial.image}
                                    alt={testimonial.name}
                                    className="w-14 h-14 rounded-full object-cover ring-2 ring-offset-2"
                                    style={{
                                        ['--tw-ring-color' as string]: `hsla(${accentHue}, 60%, 55%, 0.5)`,
                                        ['--tw-ring-offset-color' as string]: 'var(--modal-glass-bg)',
                                    }}
                                />
                            ) : (
                                <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${getGradientColor(testimonial.name)} flex items-center justify-center text-white font-bold text-base shadow-lg`}>
                                    {getInitials(testimonial.name)}
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h4 className="font-serif font-bold text-gray-900 dark:text-white text-base">{testimonial.name}</h4>
                                {testimonial.linkedIn && (
                                    <a
                                        href={testimonial.linkedIn}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-500 hover:text-blue-400 transition-colors"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Linkedin size={16} />
                                    </a>
                                )}
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</p>
                            <p className="text-sm font-medium" style={{ color: `hsl(${accentHue}, 55%, 50%)` }}>{testimonial.company}</p>
                        </div>

                        {/* Relationship pill */}
                        {testimonial.relationship && (
                            <span
                                className="flex-shrink-0 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider rounded-full border"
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
            </motion.div>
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

// ─── Testimonials Section ───────────────────────────────────────────

const Testimonials: React.FC<TestimonialsProps> = ({ isMusicPlaying = false }) => {
    const [ref, inView] = useInView({ triggerOnce: false, threshold: 0.1 });
    const [titleRef, titleInView] = useInView({ triggerOnce: true, threshold: 0.5 });
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);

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
                                    className="flex gap-6 md:gap-8 items-stretch py-4 w-max animate-marquee hover:[animation-play-state:paused]"
                                >
                                    {marqueeItems.map((testimonial: Testimonial, idx: number) => (
                                        <div key={`${testimonial.id}-${idx}`} className="w-[320px] md:w-[420px] flex-shrink-0">
                                            <TestimonialCard
                                                testimonial={testimonial}
                                                onClick={() => setSelectedTestimonial(testimonial)}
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

            {/* Expanded Testimonial Detail Overlay */}
            <AnimatePresence>
                {selectedTestimonial && (
                    <ExpandedTestimonial
                        testimonial={selectedTestimonial}
                        onClose={() => setSelectedTestimonial(null)}
                    />
                )}
            </AnimatePresence>
        </>
    );
};

export default Testimonials;
