import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Clock, ChevronLeft, ChevronRight, BookOpen, Sparkles, ArrowRight } from 'lucide-react';
import { blogCategories, blogs as fallbackBlogs } from '../data/blogs';
import { getVisibleBlogs } from '../lib/storage';
import { Blog } from '../types';
import ThanosText from './ThanosText';
import ScrollSqueeze from './ScrollSqueeze';

interface BlogsProps {
    isMusicPlaying?: boolean;
}

const areBlogsEqual = (a: Blog[], b: Blog[]) => {
  if (a.length !== b.length) return false;
  const sortById = (x: Blog, y: Blog) => x.id - y.id;
  const sortedA = [...a].sort(sortById);
  const sortedB = [...b].sort(sortById);
  
  return sortedA.every((blogA, idx) => {
    const blogB = sortedB[idx];
    return blogB &&
      blogA.id === blogB.id &&
      blogA.title === blogB.title &&
      blogA.excerpt === blogB.excerpt &&
      blogA.coverImage === blogB.coverImage &&
      blogA.category === blogB.category &&
      blogA.featured === blogB.featured &&
      blogA.readTime === blogB.readTime &&
      blogA.externalUrl === blogB.externalUrl;
  });
};

const Blogs: React.FC<BlogsProps> = ({ isMusicPlaying = false }) => {
    const navigate = useNavigate();
    const [blogs, setBlogs] = useState<Blog[]>(fallbackBlogs);
    const [refreshKey, setRefreshKey] = useState(0);

    // Fetch only visible blogs from storage
    const fetchBlogs = async () => {
        const data = await getVisibleBlogs();
        if (data && data.length > 0) {
            setBlogs(prev => {
                if (areBlogsEqual(prev, data)) {
                    return prev;
                }
                return data;
            });
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const [ref, inView] = useInView({
        triggerOnce: true,
        threshold: 0.1,
    });

    const [titleRef, titleInView] = useInView({
        triggerOnce: true,
        threshold: 0.5,
    });

    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
        if (inView) {
            const timer = setTimeout(() => {
                setHasAnimated(true);
            }, 1000); // 1 second covers the stagger entrance animations
            return () => clearTimeout(timer);
        }
    }, [inView, refreshKey]);

    // Listen to global app-refresh event to hot-reload database data and replay transitions
    useEffect(() => {
        const handleRefresh = async () => {
            setHasAnimated(false);
            await fetchBlogs();
            setFrontIndex(0);
            setRefreshKey(prev => prev + 1);
        };
        window.addEventListener('app-refresh', handleRefresh);
        return () => window.removeEventListener('app-refresh', handleRefresh);
    }, []);

    const [selectedCategory, setSelectedCategory] = useState('All');
    const [frontIndex, setFrontIndex] = useState(0);
    const [isHovering, setIsHovering] = useState<number | null>(null);

    // Memoize filtered blogs to prevent unnecessary recalculations
    const filteredBlogs = useMemo(() => {
        const rawList = selectedCategory === 'All'
            ? [...blogs]
            : blogs.filter(blog => blog.category === selectedCategory);
            
        return rawList.sort((a, b) => {
            if (a.featured && !b.featured) return -1;
            if (!a.featured && b.featured) return 1;
            return 0; // retain backend displayOrder
        });
    }, [selectedCategory, blogs]);

    // Reset front index when category changes
    React.useEffect(() => {
        setFrontIndex(0);
    }, [selectedCategory]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 80,
                damping: 20,
                duration: 0.6
            },
        },
    };

    const cardVariants = {
        hidden: { opacity: 0, y: 40, scale: 0.95 },
        visible: (i: number) => ({
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                type: "spring",
                stiffness: 70,
                damping: 18,
                delay: i * 0.1,
            },
        }),
    };

    // Format date for display
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Navigate cards for mobile
    const goToNext = () => {
        if (filteredBlogs.length > 0) {
            setFrontIndex((prev) => (prev + 1) % filteredBlogs.length);
        }
    };

    const goToPrev = () => {
        if (filteredBlogs.length > 0) {
            setFrontIndex((prev) => (prev - 1 + filteredBlogs.length) % filteredBlogs.length);
        }
    };

    const bringToFront = (idx: number) => {
        setFrontIndex(idx);
    };

    // Get card position in a fan spread
    const getCardStyle = (idx: number) => {
        const totalCards = filteredBlogs.length;
        if (totalCards === 0) return { zIndex: 0, scale: 1, x: 0, y: 0, rotate: 0, opacity: 0 };

        let relativePos = idx - frontIndex;

        if (relativePos > totalCards / 2) relativePos -= totalCards;
        if (relativePos < -totalCards / 2) relativePos += totalCards;

        if (relativePos === 0) {
            return {
                zIndex: 20,
                scale: 1.02,
                x: 0,
                y: -8,
                rotate: 0,
                opacity: 1,
                filter: 'blur(0px)',
                boxShadow: '0 30px 60px -15px rgba(99, 102, 241, 0.35), 0 15px 30px -10px rgba(0, 0, 0, 0.15)',
            };
        }

        if (relativePos < 0) {
            const absPos = Math.abs(relativePos);
            if (absPos > 2) {
                return {
                    zIndex: 0, scale: 0.8, x: -200, y: 40, rotate: -35, opacity: 0,
                    filter: 'blur(10px)', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                };
            }
            return {
                zIndex: 10 - absPos,
                scale: 0.92 - absPos * 0.05,
                x: relativePos * 65,
                y: absPos * 18,
                rotate: relativePos * 12,
                opacity: 0.8 - absPos * 0.25,
                filter: `blur(${absPos * 3}px)`,
                boxShadow: `0 ${12 - absPos * 4}px ${24 - absPos * 6}px -6px rgba(0, 0, 0, ${0.12 - absPos * 0.03})`,
            };
        }

        if (relativePos > 0) {
            if (relativePos > 2) {
                return {
                    zIndex: 0, scale: 0.8, x: 200, y: 40, rotate: 35, opacity: 0,
                    filter: 'blur(10px)', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                };
            }
            return {
                zIndex: 10 - relativePos,
                scale: 0.92 - relativePos * 0.05,
                x: relativePos * 65,
                y: relativePos * 18,
                rotate: relativePos * 12,
                opacity: 0.8 - relativePos * 0.25,
                filter: `blur(${relativePos * 3}px)`,
                boxShadow: `0 ${12 - relativePos * 4}px ${24 - relativePos * 6}px -6px rgba(0, 0, 0, ${0.12 - relativePos * 0.03})`,
            };
        }

        return {
            zIndex: 0, scale: 0.85, x: 0, y: 0, rotate: 0, opacity: 0,
            filter: 'blur(10px)', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
        };
    };

    const handleBlogClick = (blog: Blog) => {
        if (blog.externalUrl && blog.externalUrl.trim() !== '') {
            window.open(blog.externalUrl, '_blank', 'noopener,noreferrer');
        } else {
            // Navigate to article page
            navigate(`/article/${blog.id}`);
        }
    };

    return (
        <section id="blogs" className="section relative overflow-hidden py-16 md:py-28 bg-gradient-to-b from-white via-gray-50/50 to-white">
            {/* Premium Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-primary-100 via-primary-50 to-transparent rounded-full translate-x-1/3 -translate-y-1/3 opacity-40 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-purple-100 via-blue-50 to-transparent rounded-full -translate-x-1/3 translate-y-1/3 opacity-30 blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary-50/20 to-transparent rounded-full opacity-50"></div>

            <motion.div
                key={refreshKey}
                ref={ref}
                variants={containerVariants}
                initial={hasAnimated ? "visible" : "hidden"}
                animate={inView ? "visible" : "hidden"}
                className="relative z-10 max-w-6xl mx-auto px-4"
            >
                {/* Section Header */}
                <ScrollSqueeze>
                    <motion.div variants={itemVariants} className="text-center mb-12 md:mb-16">
                        <motion.h2
                            ref={titleRef}
                            className={`section-title text-3xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 relative inline-block ${titleInView ? 'animate-underline' : ''}`}
                        >
                            <ThanosText
                                normalText="Blogs & Articles"
                                funText="My Brain Dumps 🧠✨"
                                isFunMode={isMusicPlaying}
                            />
                        </motion.h2>

                        <motion.p
                            variants={itemVariants}
                            className="text-gray-600 max-w-2xl mx-auto text-base md:text-lg leading-relaxed"
                        >
                            <ThanosText
                                normalText="Sharing insights, tutorials, and thoughts on technology, data science, and everything in between."
                                funText="Warning: Reading my blogs may cause sudden bursts of knowledge! 📚 I write about tech stuff that actually makes sense. 🚀"
                                isFunMode={isMusicPlaying}
                            />
                        </motion.p>
                    </motion.div>
                </ScrollSqueeze>

                {/* Category Filter */}
                <ScrollSqueeze>
                    <motion.div variants={itemVariants} className="mb-10 md:mb-14">
                    <div className="flex flex-nowrap md:flex-wrap md:justify-center gap-2 md:gap-3 overflow-x-auto pb-3 -mx-2 px-2 scrollbar-hide">
                        {blogCategories.map((category, index) => (
                            <motion.button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 relative overflow-hidden ${selectedCategory === category
                                    ? 'bg-gradient-to-r from-primary-500 to-primary-400 text-white shadow-lg shadow-primary-500/40'
                                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 hover:border-primary-200 hover:text-primary-600'
                                    }`}
                                whileHover={{ scale: 1.05, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                {selectedCategory === category && (
                                    <motion.span
                                        className="absolute inset-0 bg-white/20"
                                        initial={{ x: '-100%' }}
                                        animate={{ x: '100%' }}
                                        transition={{ duration: 0.6, ease: "easeInOut" }}
                                    />
                                )}
                                {category}
                            </motion.button>
                        ))}
                    </div>
                </motion.div>
            </ScrollSqueeze>

                {/* Blog Cards */}
                <ScrollSqueeze>
                    <motion.div variants={itemVariants}>
                    {filteredBlogs.length > 0 ? (
                        <>
                            {/* Mobile View - Card Stack */}
                            <div className="md:hidden relative h-[500px] flex items-center justify-center">
                                {/* Navigation Arrows */}
                                {filteredBlogs.length > 1 && (
                                    <>
                                        <motion.button
                                            onClick={goToPrev}
                                            className="absolute left-0 z-30 w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-xl flex items-center justify-center border border-gray-100"
                                            whileHover={{ scale: 1.1, x: -2 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <ChevronLeft size={24} className="text-gray-700" />
                                        </motion.button>
                                        <motion.button
                                            onClick={goToNext}
                                            className="absolute right-0 z-30 w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-xl flex items-center justify-center border border-gray-100"
                                            whileHover={{ scale: 1.1, x: 2 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <ChevronRight size={24} className="text-gray-700" />
                                        </motion.button>
                                    </>
                                )}

                                {/* Cards Stack */}
                                <div className="relative w-full max-w-[300px] h-[450px]" style={{ perspective: '1200px' }}>
                                    {filteredBlogs.map((blog, idx) => {
                                        const style = getCardStyle(idx);
                                        const isFront = idx === frontIndex;

                                        return (
                                            <motion.div
                                                key={blog.id}
                                                className={`absolute inset-0 overflow-hidden glass-card cursor-pointer ${blog.featured && isFront
                                                    ? 'ring-2 ring-primary-400 ring-offset-2'
                                                    : ''
                                                    }`}
                                                initial={false}
                                                animate={{
                                                    zIndex: style.zIndex,
                                                    scale: style.scale,
                                                    x: style.x,
                                                    y: style.y,
                                                    opacity: style.opacity,
                                                    rotate: style.rotate,
                                                    filter: style.filter,
                                                    boxShadow: style.boxShadow,
                                                }}
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 120,
                                                    damping: 18,
                                                    mass: 0.8,
                                                }}
                                                onClick={() => !isFront ? bringToFront(idx) : handleBlogClick(blog)}
                                                style={{
                                                    transformStyle: 'preserve-3d',
                                                    willChange: 'transform, opacity',
                                                    backfaceVisibility: 'hidden',
                                                }}
                                            >
                                                {/* Gradient Overlay on Image */}
                                                <div className="relative h-44 overflow-hidden">
                                                    <img
                                                        src={blog.coverImage}
                                                        alt={blog.title}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover transition-transform duration-700"
                                                        style={{ transform: isFront ? 'scale(1.05)' : 'scale(1)' }}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>

                                                    {/* Badges */}
                                                    <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap gap-2">
                                                        {blog.featured && (
                                                            <motion.div
                                                                className="flex items-center gap-1.5 bg-gradient-to-r from-primary-500 to-primary-400 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
                                                                animate={{ scale: [1, 1.05, 1] }}
                                                                transition={{ duration: 2, repeat: Infinity }}
                                                            >
                                                                <Sparkles size={12} />
                                                                Featured
                                                            </motion.div>
                                                        )}
                                                    </div>

                                                    {/* Category at bottom of image */}
                                                    <div className="absolute bottom-3 left-3">
                                                        <span className="bg-white/95 backdrop-blur-sm text-gray-800 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">
                                                            {blog.category}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Card Content */}
                                                <div className="p-5">
                                                    <h3 className="font-serif text-lg font-bold mb-2 line-clamp-2 text-gray-900">
                                                        {blog.title}
                                                    </h3>
                                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">
                                                        {blog.excerpt}
                                                    </p>

                                                    {/* Author & Meta */}
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <img
                                                            src={blog.author.avatar}
                                                            alt={blog.author.name}
                                                            loading="lazy"
                                                            className="w-8 h-8 rounded-full object-cover border-2 border-primary-200 shadow-sm"
                                                        />
                                                        <div className="flex-1">
                                                            <p className="text-xs font-semibold text-gray-900">{blog.author.name}</p>
                                                            <p className="text-xs text-gray-400">{formatDate(blog.publishedAt)} · {blog.readTime} min</p>
                                                        </div>
                                                    </div>

                                                    {/* Read Button */}
                                                    {isFront && (
                                                        <motion.button
                                                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-500 to-primary-400 text-white text-sm py-3 rounded-xl font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all"
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: 0.2 }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleBlogClick(blog);
                                                            }}
                                                        >
                                                            <BookOpen size={16} />
                                                            Read Article
                                                        </motion.button>
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Enhanced Dots indicator */}
                                {filteredBlogs.length > 1 && (
                                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                                        {filteredBlogs.map((_, idx) => (
                                            <motion.button
                                                key={idx}
                                                className={`rounded-full transition-all duration-300 ${idx === frontIndex
                                                    ? 'w-6 h-2 bg-gradient-to-r from-primary-500 to-primary-400'
                                                    : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                                                    }`}
                                                onClick={() => bringToFront(idx)}
                                                whileHover={{ scale: 1.2 }}
                                                whileTap={{ scale: 0.9 }}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Desktop View - Premium Grid */}
                            <div className="hidden md:grid grid-cols-2 gap-8">
                                {filteredBlogs.slice(0, 5).map((blog, idx) => (
                                    <motion.div
                                        key={blog.id}
                                        custom={idx}
                                        variants={cardVariants}
                                        className={`group relative overflow-hidden glass-card cursor-pointer transition-all duration-500 ${idx === 0 ? 'md:col-span-2' : ''} ${blog.featured
                                            ? 'ring-2 ring-primary-400 ring-offset-4 shadow-xl shadow-primary-200/40'
                                            : ''
                                            }`}
                                        whileHover={{ y: -12, scale: 1.02 }}
                                        onClick={() => handleBlogClick(blog)}
                                        onMouseEnter={() => setIsHovering(blog.id)}
                                        onMouseLeave={() => setIsHovering(null)}
                                    >
                                        {/* Cover Image with Overlay */}
                                        <div className={`relative ${idx === 0 ? 'h-64 md:h-[400px]' : 'h-52'} overflow-hidden`}>
                                            <motion.img
                                                src={blog.coverImage}
                                                alt={blog.title}
                                                className="w-full h-full object-cover"
                                                animate={{ scale: isHovering === blog.id ? 1.1 : 1 }}
                                                transition={{ duration: 0.6, ease: "easeOut" }}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300"></div>

                                            {/* Badges */}
                                            <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                                                {blog.featured && (
                                                    <motion.div
                                                        className="flex items-center gap-1.5 bg-gradient-to-r from-primary-500 to-primary-400 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg"
                                                        animate={{ scale: [1, 1.05, 1] }}
                                                        transition={{ duration: 2, repeat: Infinity }}
                                                    >
                                                        <Sparkles size={12} fill="currentColor" />
                                                        Featured
                                                    </motion.div>
                                                )}
                                            </div>

                                            {/* Category Badge */}
                                            <div className="absolute top-4 right-4 z-20">
                                                <span className="bg-white/95 backdrop-blur-sm text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md">
                                                    {blog.category}
                                                </span>
                                            </div>

                                            {/* Read Time Badge */}
                                            <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 text-white/90 text-xs font-medium">
                                                <Clock size={14} />
                                                {blog.readTime} min read
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="p-6">
                                            <h3 className="font-serif text-xl font-bold mb-3 text-gray-900 group-hover:text-primary-600 transition-colors duration-300 line-clamp-2">
                                                {blog.title}
                                            </h3>
                                            <p className="text-gray-500 mb-5 line-clamp-2 leading-relaxed text-sm">
                                                {blog.excerpt}
                                            </p>

                                            {/* Author */}
                                            <div className="flex items-center gap-3 mb-5 pb-5 border-b border-gray-100">
                                                <img
                                                    src={blog.author.avatar}
                                                    alt={blog.author.name}
                                                    loading="lazy"
                                                    className="w-10 h-10 rounded-full object-cover border-2 border-primary-200 shadow-lg shadow-primary-500/20"
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-900">{blog.author.name}</p>
                                                    <p className="text-xs text-gray-400">{formatDate(blog.publishedAt)}</p>
                                                </div>
                                            </div>

                                            {/* Tags */}
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {blog.tags.slice(0, 3).map((tag, index) => (
                                                    <span
                                                        key={index}
                                                        className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-medium hover:bg-primary-50 hover:text-primary-600 transition-colors"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Read CTA */}
                                            <motion.div
                                                className="flex items-center gap-2 text-primary-500 font-semibold text-sm"
                                                animate={{ x: isHovering === blog.id ? 5 : 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                Read Article
                                                <ArrowRight size={16} />
                                            </motion.div>
                                        </div>

                                        {/* Hover Glow Effect */}
                                        <motion.div
                                            className="absolute inset-0 rounded-2xl pointer-events-none"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: isHovering === blog.id ? 1 : 0 }}
                                            style={{
                                                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), transparent)',
                                            }}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </>
                    ) : (
                        /* Empty State */
                        <motion.div
                            variants={itemVariants}
                            className="text-center py-20"
                        >
                            <motion.div
                                className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-primary-100 to-primary-50 rounded-2xl flex items-center justify-center shadow-lg"
                                animate={{ rotate: [0, 5, -5, 0] }}
                                transition={{ duration: 4, repeat: Infinity }}
                            >
                                <BookOpen className="w-12 h-12 text-primary-500" />
                            </motion.div>
                            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-3">
                                No blogs in this category yet
                            </h3>
                            <p className="text-gray-500 max-w-md mx-auto">
                                Check back soon for new articles or explore other categories!
                            </p>
                            <motion.button
                                onClick={() => setSelectedCategory('All')}
                                className="mt-6 px-6 py-3 bg-primary-500 text-white rounded-full font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                View All Blogs
                            </motion.button>
                        </motion.div>
                    )}
                </motion.div>
            </ScrollSqueeze>
            </motion.div>
        </section>
    );
};

export default Blogs;
