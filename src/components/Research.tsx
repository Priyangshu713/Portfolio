import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { FileText, Clock, CheckCircle, ExternalLink, BookOpen, Users, Calendar, X, ImageIcon, Lightbulb, Target, TrendingUp, ChevronLeft, ChevronRight, Database, Eye } from 'lucide-react';
import { researchPapers as fallbackPapers, ResearchPaper, ResearchFigure } from '../data/research';
import { getResearchPapers, ResearchPaper as SupabaseResearchPaper } from '../lib/researchStorage';
import ThanosText from './ThanosText';

interface ResearchProps {
    isMusicPlaying?: boolean;
}

// Figure Thumbnail with progressive loading
const FigureThumbnail: React.FC<{
    figure: ResearchFigure;
    index: number;
    onClick: () => void;
}> = ({ figure, index, onClick }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [showImage, setShowImage] = useState(false);

    useEffect(() => {
        const img = new Image();
        img.src = figure.image;
        img.onload = () => {
            setIsLoaded(true);
            setTimeout(() => setShowImage(true), 100);
        };
    }, [figure.image]);

    return (
        <motion.div
            className="w-full aspect-[4/3] rounded-lg overflow-hidden border-2 border-gray-200 cursor-pointer hover:border-primary-400 transition-all shadow-sm hover:shadow-md bg-gray-100 relative"
            whileHover={{ scale: 1.02 }}
            onClick={onClick}
        >
            {/* Loading skeleton */}
            {!isLoaded && (
                <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                </div>
            )}
            <img
                src={figure.image}
                alt={figure.caption}
                className={`w-full h-full object-contain bg-white p-1 transition-all duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'
                    } ${showImage ? 'blur-0' : 'blur-md'}`}
            />
            {/* Figure number badge */}
            <div className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                Fig {index + 1}
            </div>
        </motion.div>
    );
};

// Figure Lightbox with progressive loading
const FigureLightbox: React.FC<{
    paper: ResearchPaper;
    figureIndex: number;
    onClose: () => void;
    onNavigate: (index: number) => void;
}> = ({ paper, figureIndex, onClose, onNavigate }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [showImage, setShowImage] = useState(false);
    const figure = paper.figures[figureIndex];

    useEffect(() => {
        // Reset loading state when figure changes
        setIsLoaded(false);
        setShowImage(false);

        const img = new Image();
        img.src = figure.image;
        img.onload = () => {
            setIsLoaded(true);
            setTimeout(() => setShowImage(true), 100);
        };
    }, [figure.image]);

    return (
        <motion.div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="relative bg-white rounded-2xl overflow-hidden shadow-2xl max-w-[90vw] max-h-[90vh]"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                    onClick={onClose}
                >
                    <X size={20} />
                </button>

                {/* Left Arrow */}
                {paper.figures.length > 1 && (
                    <button
                        className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all"
                        onClick={() => onNavigate(figureIndex === 0 ? paper.figures.length - 1 : figureIndex - 1)}
                    >
                        <ChevronLeft size={24} className="text-gray-700" />
                    </button>
                )}

                {/* Right Arrow */}
                {paper.figures.length > 1 && (
                    <button
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all"
                        onClick={() => onNavigate(figureIndex === paper.figures.length - 1 ? 0 : figureIndex + 1)}
                    >
                        <ChevronRight size={24} className="text-gray-700" />
                    </button>
                )}

                <div className="p-4 relative bg-gray-100" style={{ minWidth: '300px', minHeight: '200px' }}>
                    {/* Loading skeleton */}
                    {!isLoaded && (
                        <div className="absolute inset-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse rounded-lg flex items-center justify-center">
                            <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                        </div>
                    )}
                    <img
                        src={figure.image}
                        alt={figure.caption}
                        className={`max-w-full max-h-[70vh] mx-auto rounded-lg bg-white transition-all duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'
                            } ${showImage ? 'blur-0' : 'blur-xl scale-105'}`}
                        style={{
                            clipPath: showImage
                                ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
                                : 'polygon(0 0, 100% 0, 100% 0%, 0 0%)',
                            transition: 'clip-path 0.8s ease-out, filter 0.6s ease-out, opacity 0.3s ease-out, transform 0.6s ease-out'
                        }}
                    />
                </div>
                <div className="p-6 bg-gray-50">
                    <p className="text-gray-700 font-medium text-center">
                        {figure.caption}
                    </p>
                </div>

                {/* Figure Navigation Dots */}
                {paper.figures.length > 1 && (
                    <div className="flex justify-center gap-2 pb-4 bg-gray-50">
                        {paper.figures.map((_, idx) => (
                            <button
                                key={idx}
                                className={`w-3 h-3 rounded-full transition-colors ${idx === figureIndex ? 'bg-primary-500' : 'bg-gray-300 hover:bg-gray-400'
                                    }`}
                                onClick={() => onNavigate(idx)}
                            />
                        ))}
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

const Research: React.FC<ResearchProps> = ({ isMusicPlaying = false }) => {
    const [ref, inView] = useInView({ triggerOnce: false, threshold: 0.1 });
    const [titleRef, titleInView] = useInView({ triggerOnce: true, threshold: 0.5 });
    const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);
    const [selectedFigure, setSelectedFigure] = useState<number | null>(null);
    const [expandedAbstract, setExpandedAbstract] = useState<number | null>(null);
    const [expandedAuthors, setExpandedAuthors] = useState<number | null>(null);
    const [researchPapers, setResearchPapers] = useState<ResearchPaper[]>(fallbackPapers);

    useEffect(() => {
        getResearchPapers().then((papers: SupabaseResearchPaper[]) => {
            if (papers.length > 0) {
                setResearchPapers(papers.map(p => ({
                    id: p.id,
                    title: p.title,
                    journal: p.journal,
                    status: p.status,
                    abstract: p.abstract,
                    authors: p.authors,
                    year: p.year,
                    figures: p.figures,
                    link: p.link,
                    doi: p.doi,
                    pdfDownload: p.pdfDownload,
                    problemStatement: p.problemStatement,
                    keyContribution: p.keyContribution,
                    impact: p.impact,
                    tags: p.tags,
                    datasetSize: p.datasetSize,
                })));
            }
        });
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { type: "spring", stiffness: 100, damping: 20 }
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'published':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'under_review':
                return <Clock className="w-4 h-4 text-amber-500 animate-pulse" />;
            default:
                return <FileText className="w-4 h-4 text-blue-500" />;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'published':
                return 'Published';
            case 'under_review':
                return 'Under Review';
            default:
                return 'In Progress';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'published':
                return 'bg-green-100 text-green-700 border-green-200';
            case 'under_review':
                return 'bg-amber-100 text-amber-700 border-amber-200';
            default:
                return 'bg-blue-100 text-blue-700 border-blue-200';
        }
    };

    return (
        <section id="research" className="section py-12 md:py-24 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100 rounded-full translate-x-1/2 -translate-y-1/2 opacity-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-100 rounded-full -translate-x-1/2 translate-y-1/2 opacity-20 blur-3xl"></div>

            <motion.div
                ref={ref}
                variants={containerVariants}
                initial="hidden"
                animate={inView ? "visible" : "hidden"}
                className="relative z-10 max-w-6xl mx-auto px-4"
            >
                {/* Section Header */}
                <motion.div variants={itemVariants} className="text-center mb-8 md:mb-16">
                    <h2
                        ref={titleRef}
                        className={`text-3xl md:text-5xl font-serif font-bold mb-4 relative inline-block section-title ${titleInView ? 'animate-underline' : ''}`}
                    >
                        <ThanosText
                            normalText="Research & Publications"
                            funText="The Nerdy Stuff 🔬"
                            isFunMode={isMusicPlaying}
                        />
                    </h2>
                    <p className="text-gray-600 max-w-2xl mx-auto mt-4 md:mt-6 text-sm md:text-lg">
                        <ThanosText
                            normalText="Beyond projects, I'm contributing to the academic community. Here's my research work that bridges theory with real-world applications."
                            funText="When I'm not building cool apps, I'm writing papers that even professors have to read! 📚 Check out what I've been cooking in the research kitchen."
                            isFunMode={isMusicPlaying}
                        />
                    </p>
                </motion.div>

                {/* Research Cards Grid */}
                <motion.div variants={itemVariants} className="grid gap-6 md:gap-8 lg:grid-cols-1">
                    {researchPapers.map((paper, index) => (
                        <motion.div
                            key={paper.id}
                            className="group relative bg-white rounded-xl md:rounded-2xl border border-gray-100 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden"
                            whileHover={{ y: -5 }}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            {/* Gradient top border */}
                            <div className="absolute top-0 left-0 right-0 h-1 md:h-1.5 bg-gradient-to-r from-primary-500 via-purple-500 to-blue-500"></div>

                            <div className="p-4 md:p-8 lg:p-10">
                                {/* Header Row */}
                                <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4 mb-4 md:mb-6">
                                    <div className={`flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full border text-xs md:text-sm font-bold ${getStatusColor(paper.status)}`}>
                                        {getStatusIcon(paper.status)}
                                        {getStatusLabel(paper.status)}
                                    </div>
                                    <div className="flex items-center gap-3 md:gap-4">
                                        <div className="flex items-center gap-1 md:gap-2 text-gray-500 text-xs md:text-sm">
                                            <Calendar size={12} className="md:w-[14px] md:h-[14px]" />
                                            {paper.year}
                                        </div>
                                        <div className="flex items-center gap-1 md:gap-2 text-gray-500 text-xs md:text-sm">
                                            <Users size={12} className="md:w-[14px] md:h-[14px]" />
                                            {paper.authors.length}
                                        </div>
                                        {paper.datasetSize && (
                                            <div className="flex items-center gap-1 md:gap-2 text-primary-600 text-xs md:text-sm font-medium bg-primary-50 px-2 py-0.5 rounded-full">
                                                <Database size={12} className="md:w-[14px] md:h-[14px]" />
                                                {paper.datasetSize}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Title */}
                                <h3 className="font-serif text-lg md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-primary-600 transition-colors leading-tight">
                                    {paper.title}
                                </h3>

                                {/* Journal/Conference */}
                                <div className="flex items-center gap-2 text-primary-600 mb-3 md:mb-4">
                                    <BookOpen size={16} className="md:w-[18px] md:h-[18px]" />
                                    <span className="font-semibold text-sm md:text-lg">{paper.journal}</span>
                                </div>

                                {/* Authors - Collapsible on mobile */}
                                <div className="mb-4 md:mb-6">
                                    <h4 className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                        <Users size={12} className="md:w-[14px] md:h-[14px]" />
                                        Authors
                                    </h4>
                                    <div className="flex flex-wrap gap-1.5 md:gap-2">
                                        {/* On mobile, show only lead author + count, on desktop show all */}
                                        <span className="px-2 md:px-3 py-1 md:py-1.5 rounded-full text-xs md:text-sm font-medium bg-primary-100 text-primary-700 border border-primary-200">
                                            {paper.authors[0]}
                                            <span className="ml-1 text-xs">(Lead)</span>
                                        </span>
                                        {paper.authors.length > 1 && (
                                            <>
                                                {/* Desktop: show all authors */}
                                                <div className="hidden md:flex flex-wrap gap-2">
                                                    {paper.authors.slice(1).map((author, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-700"
                                                        >
                                                            {author}
                                                        </span>
                                                    ))}
                                                </div>
                                                {/* Mobile: show +N more button */}
                                                {expandedAuthors !== paper.id ? (
                                                    <button
                                                        className="md:hidden px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                                                        onClick={() => setExpandedAuthors(paper.id)}
                                                    >
                                                        +{paper.authors.length - 1} more
                                                    </button>
                                                ) : (
                                                    <div className="md:hidden flex flex-wrap gap-1.5">
                                                        {paper.authors.slice(1).map((author, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
                                                            >
                                                                {author}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* WHY THIS MATTERS - Compact on mobile */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 mb-4 md:mb-8">
                                    {/* Problem */}
                                    <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg md:rounded-xl p-3 md:p-5 border border-red-100">
                                        <div className="flex items-center gap-2 text-red-600 font-bold mb-1 md:mb-2 text-sm md:text-base">
                                            <Target size={14} className="md:w-[18px] md:h-[18px]" />
                                            The Problem
                                        </div>
                                        <p className="text-gray-700 text-xs md:text-sm leading-relaxed">
                                            {paper.problemStatement}
                                        </p>
                                    </div>

                                    {/* Solution */}
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg md:rounded-xl p-3 md:p-5 border border-blue-100">
                                        <div className="flex items-center gap-2 text-blue-600 font-bold mb-1 md:mb-2 text-sm md:text-base">
                                            <Lightbulb size={14} className="md:w-[18px] md:h-[18px]" />
                                            My Contribution
                                        </div>
                                        <p className="text-gray-700 text-xs md:text-sm leading-relaxed">
                                            {paper.keyContribution}
                                        </p>
                                    </div>

                                    {/* Impact */}
                                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg md:rounded-xl p-3 md:p-5 border border-green-100">
                                        <div className="flex items-center gap-2 text-green-600 font-bold mb-1 md:mb-2 text-sm md:text-base">
                                            <TrendingUp size={14} className="md:w-[18px] md:h-[18px]" />
                                            Real-World Impact
                                        </div>
                                        <p className="text-gray-700 text-xs md:text-sm leading-relaxed">
                                            {paper.impact}
                                        </p>
                                    </div>
                                </div>

                                {/* Tags - horizontal scroll on mobile */}
                                <div className="flex flex-nowrap md:flex-wrap gap-1.5 md:gap-2 mb-4 md:mb-6 overflow-x-auto pb-2 md:pb-0 -mx-1 px-1">
                                    {paper.tags.map((tag, idx) => (
                                        <span
                                            key={idx}
                                            className="flex-shrink-0 px-2 md:px-3 py-0.5 md:py-1 bg-gray-100 text-gray-700 rounded-full text-xs md:text-sm font-medium hover:bg-primary-100 hover:text-primary-700 transition-colors"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Abstract - Collapsible on mobile */}
                                <div className="bg-gray-50 rounded-lg md:rounded-xl p-3 md:p-5 mb-4 md:mb-6">
                                    <h4 className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Abstract</h4>
                                    <div className="relative">
                                        <p className={`text-gray-700 text-sm md:text-base leading-relaxed ${expandedAbstract !== paper.id ? 'line-clamp-3 md:line-clamp-none' : ''
                                            }`}>
                                            {paper.abstract}
                                        </p>
                                        {/* Show Read More only on mobile */}
                                        <button
                                            className="md:hidden text-primary-600 text-sm font-medium mt-1"
                                            onClick={() => setExpandedAbstract(
                                                expandedAbstract === paper.id ? null : paper.id
                                            )}
                                        >
                                            {expandedAbstract === paper.id ? 'Show less' : 'Read more...'}
                                        </button>
                                    </div>
                                </div>

                                {/* Figures Preview */}
                                {paper.figures.length > 0 && (
                                    <div className="mb-6">
                                        <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                            <ImageIcon size={14} />
                                            Research Figures ({paper.figures.length})
                                        </h4>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                            {paper.figures.map((figure, idx) => (
                                                <FigureThumbnail
                                                    key={idx}
                                                    figure={figure}
                                                    index={idx}
                                                    onClick={() => {
                                                        setSelectedPaper(paper);
                                                        setSelectedFigure(idx);
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Empty state for figures */}
                                {paper.figures.length === 0 && paper.status !== 'published' && (
                                    <div className="mb-6 p-5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-200">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                                <ImageIcon size={20} className="text-gray-400" />
                                            </div>
                                            <p className="text-gray-500 text-sm">
                                                📊 Figures and visualizations will be added once the paper is published.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100">
                                    {paper.link ? (
                                        <motion.a
                                            href={paper.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-400 text-white rounded-full font-bold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 hover:scale-105 border border-white/20 backdrop-blur-sm transition-all"
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <ExternalLink size={18} />
                                            Read Full Paper
                                        </motion.a>
                                    ) : (
                                        <div className="flex items-center gap-2 px-5 py-3 bg-amber-50 text-amber-700 rounded-xl font-medium border border-amber-200">
                                            <Clock size={16} className="animate-pulse" />
                                            Paper link available after publication
                                        </div>
                                    )}

                                    {/* PDF Download Button */}
                                    {paper.pdfDownload ? (
                                        <motion.a
                                            href={paper.pdfDownload}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-full font-bold hover:border-primary-300 hover:text-primary-600 transition-all shadow-sm hover:shadow-md"
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <Eye size={18} />
                                            View PDF
                                        </motion.a>
                                    ) : (
                                            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 text-gray-400 rounded-full text-sm border border-dashed border-gray-200">
                                                <Eye size={14} />
                                            PDF coming soon
                                        </div>
                                    )}

                                    {paper.doi && (
                                        <span className="text-sm text-gray-500 font-mono">
                                            DOI: {paper.doi}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Multiple Papers Info */}
                {researchPapers.length > 1 && (
                    <motion.p
                        variants={itemVariants}
                        className="text-center text-gray-500 mt-8"
                    >
                        Showing {researchPapers.length} research publications
                    </motion.p>
                )}

                {/* Coming Soon Teaser if no papers */}
                {researchPapers.length === 0 && (
                    <motion.div
                        variants={itemVariants}
                        className="text-center py-16"
                    >
                        <div className="w-20 h-20 mx-auto mb-6 bg-primary-100 rounded-full flex items-center justify-center">
                            <FileText className="w-10 h-10 text-primary-500" />
                        </div>
                        <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">
                            Research in Progress
                        </h3>
                        <p className="text-gray-600">
                            Exciting research is underway. Stay tuned for upcoming publications!
                        </p>
                    </motion.div>
                )}
            </motion.div>

            {/* Figure Lightbox Modal */}
            <AnimatePresence>
                {selectedPaper && selectedFigure !== null && (
                    <FigureLightbox
                        paper={selectedPaper}
                        figureIndex={selectedFigure}
                        onClose={() => {
                            setSelectedPaper(null);
                            setSelectedFigure(null);
                        }}
                        onNavigate={(idx) => setSelectedFigure(idx)}
                    />
                )}
            </AnimatePresence>
        </section>
    );
};

export default Research;
