import React from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, Check, Save, Calendar } from 'lucide-react';
import { BlogContentSection } from '../../types';

interface PreviewModalProps {
    showPreview: boolean;
    setShowPreview: (show: boolean) => void;
    readTime: number;
    handlePublish: () => void;
    saving: boolean;
    saveSuccess: boolean;
    coverImage: string;
    title: string;
    excerpt: string;
    publishedAt: string;
    tags: string[];
    sections: BlogContentSection[];
}

const PreviewModal: React.FC<PreviewModalProps> = ({
    showPreview,
    setShowPreview,
    readTime,
    handlePublish,
    saving,
    saveSuccess,
    coverImage,
    title,
    excerpt,
    publishedAt,
    tags,
    sections,
}) => {
    const formatDate = (date: string) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return ReactDOM.createPortal(
        <AnimatePresence>
            {showPreview && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4"
                    onClick={() => setShowPreview(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="w-full max-w-5xl bg-white h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Top Navigation Bar - Like ArticlePage */}
                        <nav className="flex-shrink-0 bg-white border-b border-gray-100 py-4 px-6">
                            <div className="flex items-center justify-between">
                                <button
                                    onClick={() => setShowPreview(false)}
                                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                                >
                                    <ArrowLeft size={20} />
                                    <span>Back to Blogs</span>
                                </button>

                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <Clock size={16} />
                                        <span>{readTime} min read</span>
                                    </div>
                                    <button
                                        onClick={handlePublish}
                                        disabled={saving || saveSuccess}
                                        className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all shadow-lg ${saveSuccess
                                            ? 'bg-green-500 text-white'
                                            : 'bg-primary-500 text-white hover:bg-primary-600 shadow-primary-500/30'
                                            }`}
                                    >
                                        {saveSuccess ? (
                                            <>
                                                <Check size={16} />
                                                Published!
                                            </>
                                        ) : saving ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Publishing...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={16} />
                                                Publish
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </nav>

                        {/* Scrollable Content Area */}
                        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                            {/* Hero Section */}
                            <header>
                                <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
                                    {coverImage ? (
                                        <img
                                            src={coverImage}
                                            alt={title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-gray-400 to-gray-600" />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

                                    {/* Title Overlay */}
                                    <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                                        <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight mb-4 max-w-4xl">
                                            {title || 'Untitled Article'}
                                        </h1>
                                        <p className="text-lg md:text-xl text-white/80 max-w-3xl leading-relaxed">
                                            {excerpt || 'No excerpt provided'}
                                        </p>
                                    </div>
                                </div>
                            </header>

                            {/* Article Content */}
                            <article className="max-w-3xl mx-auto px-6 py-10">
                                {/* Green Online Indicator */}
                                <div className="flex justify-center mb-6">
                                    <div className="w-3 h-3 bg-green-500 rounded-full shadow-lg shadow-green-500/50"></div>
                                </div>

                                {/* Author & Meta - Centered Layout */}
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg flex-shrink-0">
                                            <img
                                                src="/asset/profile/Normal-profile.png"
                                                alt="Author"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Priyangshu Dutta</h3>
                                            <p className="text-gray-500 text-sm">Data Analyst passionate about transforming raw data into actionable insights and building intelligent solutions.</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 text-gray-500 text-sm">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar size={14} className="text-gray-400" />
                                            <span>{formatDate(publishedAt)}</span>
                                        </div>
                                        <span className="text-gray-300">•</span>
                                        <div className="flex items-center gap-1.5">
                                            <Clock size={14} className="text-gray-400" />
                                            <span>{readTime} min read</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Separator Line */}
                                <div className="border-t border-gray-200 mb-8"></div>

                                {/* Tags - Centered */}
                                {tags.length > 0 && (
                                    <div className="flex flex-wrap justify-center gap-2 mb-8">
                                        {tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-full text-sm font-medium hover:border-primary-300 transition-colors cursor-default"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Progress Bar */}
                                <div className="w-32 h-1 bg-gray-900 rounded-full mx-auto mb-12"></div>

                                {/* Content Sections */}
                                <div className="prose prose-lg max-w-none">
                                    {sections.length === 0 ? (
                                        <p className="text-gray-400 italic text-center">No content sections added yet.</p>
                                    ) : (
                                        sections.map((section, index) => {
                                            switch (section.type) {
                                                case 'heading':
                                                    return (
                                                        <h2
                                                            key={index}
                                                            className="text-2xl md:text-3xl font-serif font-bold text-gray-900 mt-12 mb-6"
                                                        >
                                                            {section.content || 'Empty heading'}
                                                        </h2>
                                                    );
                                                case 'text':
                                                    // Parse markdown formatting for preview
                                                    const html = (section.content || 'Empty paragraph')
                                                        .replace(/\n/g, '<br />')
                                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                                        .replace(/(?<!\*)\*(?!\*)(.*?)\*(?!\*)/g, '<em>$1</em>')
                                                        .replace(/<u>(.*?)<\/u>/g, '<u>$1</u>')
                                                        .replace(/~~(.*?)~~/g, '<del>$1</del>')
                                                        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary-600 hover:text-primary-700 underline">$1</a>');
                                                    return (
                                                        <p
                                                            key={index}
                                                            className="text-lg text-gray-700 leading-relaxed mb-6"
                                                            dangerouslySetInnerHTML={{ __html: html }}
                                                        />
                                                    );
                                                case 'image':
                                                    return (
                                                        <figure key={index} className="my-12">
                                                            <div className="rounded-xl overflow-hidden shadow-xl">
                                                                {section.content ? (
                                                                    <img
                                                                        src={section.content}
                                                                        alt={section.caption || ''}
                                                                        className="w-full h-auto"
                                                                    />
                                                                ) : (
                                                                    <div className="h-48 bg-gray-200 flex items-center justify-center text-gray-400">
                                                                        No image URL
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {section.caption && (
                                                                <figcaption className="text-center text-gray-500 text-sm mt-4 italic">
                                                                    {section.caption}
                                                                </figcaption>
                                                            )}
                                                        </figure>
                                                    );
                                                case 'quote':
                                                    return (
                                                        <blockquote
                                                            key={index}
                                                            className="my-10 border-l-4 border-primary-500 pl-6 py-4 bg-gradient-to-r from-primary-50/50 to-transparent rounded-r-xl"
                                                        >
                                                            <p className="text-xl text-gray-800 italic font-serif leading-relaxed">
                                                                "{section.content || 'Empty quote'}"
                                                            </p>
                                                        </blockquote>
                                                    );
                                                default:
                                                    return null;
                                            }
                                        })
                                    )}
                                </div>
                            </article>
                        </div>{/* End Scrollable Content Area */}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default PreviewModal;
