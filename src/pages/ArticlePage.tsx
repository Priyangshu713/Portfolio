import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, ExternalLink, ArrowLeft, Sparkles, User } from 'lucide-react';
import { getBlogById } from '../lib/storage';
import { Blog, BlogContentSection } from '../types';

const ArticlePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [blog, setBlog] = useState<Blog | null>(null);
    const [imageLoaded, setImageLoaded] = useState<{ [key: string]: boolean }>({});
    const [showNav, setShowNav] = useState(false);

    // Track scroll to show/hide nav
    useEffect(() => {
        const handleScroll = () => {
            setShowNav(window.scrollY > 100);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchBlog = async () => {
            // Find the blog by ID
            const foundBlog = await getBlogById(parseInt(id || '0'));
            if (foundBlog) {
                setBlog(foundBlog);
                // Scroll to top when page loads
                window.scrollTo(0, 0);
            } else {
                // Redirect to home if blog not found
                navigate('/');
            }
        };
        fetchBlog();
    }, [id, navigate]);

    // Format date for display
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Render content section based on type
    const renderContentSection = (section: BlogContentSection, index: number) => {
        switch (section.type) {
            case 'heading':
                return (
                    <motion.h2
                        key={index}
                        className="text-2xl md:text-3xl font-serif font-bold text-gray-900 mt-10 mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        {section.content}
                    </motion.h2>
                );

            case 'text':
                // Parse markdown-style formatting
                const parseMarkdown = (text: string) => {
                    // Convert markdown syntax to HTML
                    let html = text
                        .replace(/\n/g, '<br />')
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/(?<!\*)\*(?!\*)(.*?)\*(?!\*)/g, '<em>$1</em>')
                        .replace(/<u>(.*?)<\/u>/g, '<u>$1</u>')
                        .replace(/~~(.*?)~~/g, '<del>$1</del>')
                        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary-600 hover:text-primary-700 underline">$1</a>');

                    return <span dangerouslySetInnerHTML={{ __html: html }} />;
                };

                return (
                    <motion.p
                        key={index}
                        className="text-lg md:text-xl text-gray-700 leading-relaxed mb-6 font-light"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        {parseMarkdown(section.content)}
                    </motion.p>
                );

            case 'image':
                return (
                    <motion.figure
                        key={index}
                        className="my-10 -mx-4 md:-mx-8 lg:-mx-16"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05, duration: 0.5 }}
                    >
                        <div className="relative overflow-hidden rounded-xl md:rounded-2xl shadow-2xl">
                            {!imageLoaded[section.content] && (
                                <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                            )}
                            <img
                                src={section.content}
                                alt={section.caption || 'Article image'}
                                className={`w-full h-auto transition-all duration-700 ${imageLoaded[section.content] ? 'opacity-100 blur-0' : 'opacity-0 blur-md'
                                    }`}
                                onLoad={() => setImageLoaded(prev => ({ ...prev, [section.content]: true }))}
                            />
                        </div>
                        {section.caption && (
                            <figcaption className="text-center text-gray-500 text-sm md:text-base mt-4 italic px-4">
                                {section.caption}
                            </figcaption>
                        )}
                    </motion.figure>
                );

            case 'quote':
                return (
                    <motion.blockquote
                        key={index}
                        className="my-10 border-l-4 border-primary-500 pl-6 md:pl-8 py-4 bg-gradient-to-r from-primary-50/50 to-transparent rounded-r-xl"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <p className="text-xl md:text-2xl text-gray-800 italic font-serif leading-relaxed">
                            "{section.content}"
                        </p>
                    </motion.blockquote>
                );

            default:
                return null;
        }
    };

    if (!blog) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-pulse text-gray-500">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Floating Navigation Bar - hidden at top, shows on scroll */}
            <motion.nav
                className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md border-b border-gray-100 z-50 py-4"
                initial={{ y: -100 }}
                animate={{ y: showNav ? 0 : -100 }}
                transition={{ duration: 0.3 }}
            >
                <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
                    <motion.button
                        onClick={() => navigate('/#blogs')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                        whileHover={{ x: -5 }}
                    >
                        <ArrowLeft size={20} />
                        <span className="hidden sm:inline">Back to Blogs</span>
                    </motion.button>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
                            <Clock size={16} />
                            <span>{blog.readTime} min read</span>
                        </div>
                        {blog.externalUrl && blog.externalUrl.trim() !== '' && (
                            <motion.a
                                href={blog.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-full text-sm font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <ExternalLink size={16} />
                                Read Original
                            </motion.a>
                        )}
                    </div>
                </div>
            </motion.nav>

            {/* Hero Section */}
            <header>
                {/* Cover Image - extends behind navbar */}
                <div className="relative h-[55vh] md:h-[65vh] overflow-hidden">
                    <motion.img
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.8 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                    {/* Title Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 max-w-4xl mx-auto">
                        <motion.div
                            className="flex items-center gap-3 mb-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <span className="bg-gradient-to-r from-primary-500 to-primary-400 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                                {blog.category}
                            </span>
                            {blog.featured && (
                                <span className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-sm font-medium">
                                    <Sparkles size={14} fill="currentColor" />
                                    Featured
                                </span>
                            )}
                        </motion.div>

                        <motion.h1
                            className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-white leading-tight mb-4"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            {blog.title}
                        </motion.h1>

                        <motion.p
                            className="text-lg md:text-xl text-white/80 max-w-3xl leading-relaxed"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            {blog.excerpt}
                        </motion.p>
                    </div>
                </div>
            </header>

            {/* Article Content */}
            <article className="max-w-3xl mx-auto px-4 md:px-8 py-10 md:py-16">
                {/* Author & Meta Info */}
                <motion.div
                    className="flex flex-col sm:flex-row sm:items-center gap-4 pb-8 mb-10 border-b border-gray-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    {/* Author */}
                    <div className="flex items-center gap-4 flex-1">
                        <div className="w-14 h-14 rounded-full overflow-hidden shadow-lg shadow-primary-500/30 flex-shrink-0">
                            {blog.author.avatar ? (
                                <img
                                    src={blog.author.avatar}
                                    alt={blog.author.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                                    <User size={28} className="text-white" />
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 text-lg">{blog.author.name}</h3>
                            <p className="text-gray-500 text-sm">Data Analyst</p>
                        </div>
                    </div>

                    {/* Meta - Inline format */}
                    <div className="flex items-center gap-4 text-gray-500 text-sm flex-shrink-0">
                        <div className="flex items-center gap-1.5">
                            <Calendar size={16} className="text-primary-500" />
                            <span className="font-medium">{formatDate(blog.publishedAt)}</span>
                        </div>
                        <span className="text-gray-300">•</span>
                        <div className="flex items-center gap-1.5">
                            <Clock size={16} className="text-primary-500" />
                            <span className="font-medium">{blog.readTime} min read</span>
                        </div>
                    </div>
                </motion.div>

                {/* Tags */}
                <motion.div
                    className="flex flex-wrap gap-2 mb-10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                >
                    {blog.tags.map((tag, index) => (
                        <span
                            key={index}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-primary-50 hover:text-primary-600 transition-colors cursor-default"
                        >
                            {tag}
                        </span>
                    ))}
                </motion.div>

                {/* Content Sections */}
                <div className="prose prose-lg max-w-none">
                    {blog.contentSections.map((section, index) => renderContentSection(section, index))}
                </div>

                {/* Footer */}
                <motion.div
                    className="mt-16 pt-10 border-t border-gray-200"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                >
                    {/* Author Card */}
                    <div className="bg-gradient-to-br from-gray-50 to-primary-50/30 rounded-2xl p-6 md:p-8">
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                            <div className="w-20 h-20 rounded-full overflow-hidden shadow-xl shadow-primary-500/30 flex-shrink-0">
                                {blog.author.avatar ? (
                                    <img
                                        src={blog.author.avatar}
                                        alt={blog.author.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                                        <User size={40} className="text-white" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-1">Written by</p>
                                <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">{blog.author.name}</h3>
                                <p className="text-gray-600 leading-relaxed">{blog.author.bio}</p>
                            </div>
                        </div>
                    </div>

                    {/* Back Button */}
                    <motion.button
                        onClick={() => navigate('/#blogs')}
                        className="mt-8 w-full md:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-full font-semibold shadow-xl hover:bg-gray-800 transition-all"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <ArrowLeft size={20} />
                        Back to All Blogs
                    </motion.button>
                </motion.div>
            </article>
        </div>
    );
};

export default ArticlePage;
