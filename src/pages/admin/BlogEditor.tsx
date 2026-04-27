import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, Reorder } from 'framer-motion';
import PreviewModal from '../../components/admin/PreviewModal';
import { X, Image, Type, Quote, Heading, ArrowLeft, GripVertical, ChevronDown, Eye, Bold, Italic, Underline, Strikethrough, Link, Trash2 } from 'lucide-react';
import { BlogContentSection } from '../../types';
import { getBlogById, createBlog, updateBlog } from '../../lib/storage';
import { blogCategories } from '../../data/blogs'; // Import categories

const CATEGORIES = blogCategories.filter(c => c !== 'All');
const SUGGESTED_TAGS = [
    "React", "TypeScript", "JavaScript", "Web Development", "CSS", "Tailwind",
    "Design", "UI/UX", "Tutorial", "Guide", "AI", "Machine Learning",
    "Data Science", "Python", "Frontend", "Backend", "Full Stack", "Career"
];

// Rich Text Editor Component with formatting toolbar
const RichTextEditor = ({
    value,
    onChange,
    placeholder,
    isActive,
    onFocus
}: {
    value: string;
    onChange: (val: string) => void;
    placeholder: string;
    isActive: boolean;
    onFocus: () => void;
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const applyFormat = (format: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'link') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = value.substring(start, end);

        let formatted = '';
        let cursorOffset = 0;

        switch (format) {
            case 'bold':
                formatted = `**${selectedText || 'bold text'}**`;
                cursorOffset = selectedText ? 0 : 2;
                break;
            case 'italic':
                formatted = `*${selectedText || 'italic text'}*`;
                cursorOffset = selectedText ? 0 : 1;
                break;
            case 'underline':
                formatted = `<u>${selectedText || 'underlined text'}</u>`;
                cursorOffset = selectedText ? 0 : 3;
                break;
            case 'strikethrough':
                formatted = `~~${selectedText || 'strikethrough'}~~`;
                cursorOffset = selectedText ? 0 : 2;
                break;
            case 'link':
                const url = prompt('Enter URL:');
                if (url) {
                    formatted = `[${selectedText || 'link text'}](${url})`;
                } else {
                    return;
                }
                break;
        }

        const newValue = value.substring(0, start) + formatted + value.substring(end);
        onChange(newValue);

        // Restore focus and set cursor position
        setTimeout(() => {
            textarea.focus();
            const newPos = start + (selectedText ? formatted.length : cursorOffset);
            textarea.setSelectionRange(newPos, newPos);
        }, 0);
    };

    return (
        <div className="relative">
            {/* Formatting Toolbar */}
            <div className={`flex items-center gap-1 mb-2 px-4 py-1.5 bg-gray-50 rounded-lg border border-gray-200 transition-all ${isActive ? 'opacity-100' : 'opacity-50'}`}>
                <button
                    type="button"
                    onClick={() => applyFormat('bold')}
                    className="p-1.5 hover:bg-white rounded text-gray-600 hover:text-gray-900 transition-colors"
                    title="Bold (Ctrl+B)"
                >
                    <Bold size={16} strokeWidth={2.5} />
                </button>
                <button
                    type="button"
                    onClick={() => applyFormat('italic')}
                    className="p-1.5 hover:bg-white rounded text-gray-600 hover:text-gray-900 transition-colors"
                    title="Italic (Ctrl+I)"
                >
                    <Italic size={16} />
                </button>
                <button
                    type="button"
                    onClick={() => applyFormat('underline')}
                    className="p-1.5 hover:bg-white rounded text-gray-600 hover:text-gray-900 transition-colors"
                    title="Underline (Ctrl+U)"
                >
                    <Underline size={16} />
                </button>
                <button
                    type="button"
                    onClick={() => applyFormat('strikethrough')}
                    className="p-1.5 hover:bg-white rounded text-gray-600 hover:text-gray-900 transition-colors"
                    title="Strikethrough"
                >
                    <Strikethrough size={16} />
                </button>
                <div className="w-px h-4 bg-gray-300 mx-1"></div>
                <button
                    type="button"
                    onClick={() => applyFormat('link')}
                    className="p-1.5 hover:bg-white rounded text-gray-600 hover:text-gray-900 transition-colors"
                    title="Add Link"
                >
                    <Link size={16} />
                </button>
                <span className="ml-auto text-xs text-gray-400">Supports markdown</span>
            </div>

            {/* Text Area */}
            <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={onFocus}
                onKeyDown={(e) => {
                    // Keyboard shortcuts
                    if (e.ctrlKey || e.metaKey) {
                        if (e.key === 'b') {
                            e.preventDefault();
                            applyFormat('bold');
                        } else if (e.key === 'i') {
                            e.preventDefault();
                            applyFormat('italic');
                        } else if (e.key === 'u') {
                            e.preventDefault();
                            applyFormat('underline');
                        }
                    }
                }}
                rows={Math.max(4, value.split('\n').length + 1)}
                className="w-full text-lg leading-relaxed text-gray-700 placeholder-gray-300 border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 bg-white rounded-lg px-4 py-3 resize-none"
                placeholder={placeholder}
                autoFocus={isActive}
            />
        </div>
    );
};

// Quick Action Bar Component
const QuickActions = ({ index, onAddSection }: { index?: number; onAddSection: (type: BlogContentSection['type'], index?: number) => void }) => (
    <div className="flex justify-center gap-2 py-4 opacity-0 hover:opacity-100 transition-opacity duration-200">
        <div className="bg-white shadow-md border border-gray-100 rounded-full p-1 flex items-center gap-1 scale-90 hover:scale-100 transition-all">
            <button
                type="button"
                onClick={() => onAddSection('text', index)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-600 hover:text-primary-600 tooltip"
                title="Add Text"
            >
                <Type size={18} />
            </button>
            <button
                type="button"
                onClick={() => onAddSection('heading', index)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-600 hover:text-primary-600"
                title="Add Heading"
            >
                <Heading size={18} />
            </button>
            <button
                type="button"
                onClick={() => onAddSection('image', index)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-600 hover:text-primary-600"
                title="Add Image"
            >
                <Image size={18} />
            </button>
            <button
                type="button"
                onClick={() => onAddSection('quote', index)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-600 hover:text-primary-600"
                title="Add Quote"
            >
                <Quote size={18} />
            </button>
        </div>
    </div>
);

// Unique ID generator for stable section keys
let sectionIdCounter = 0;
const generateSectionId = () => `section_${Date.now()}_${sectionIdCounter++}`;

const ensureSectionIds = (sections: BlogContentSection[]): BlogContentSection[] =>
    sections.map(s => s.id ? s : { ...s, id: generateSectionId() });

const BlogEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isNew = !id;
    const contentEndRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLTextAreaElement>(null);

    // Form state
    const [title, setTitle] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [category, setCategory] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [showTagSuggestions, setShowTagSuggestions] = useState(false);
    const [readTime, setReadTime] = useState(5);
    const [publishedAt, setPublishedAt] = useState('');
    const [externalUrl, setExternalUrl] = useState('');
    const [featured, setFeatured] = useState(false);
    const [sections, setSections] = useState<BlogContentSection[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState<number | null>(null);
    const [isDirty, setIsDirty] = useState(false);

    // Preview & Save states
    const [showPreview, setShowPreview] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const resetForm = () => {
        setTitle('');
        setExcerpt('');
        setCoverImage('');
        setCategory('');
        setTags([]);
        setReadTime(5);
        setPublishedAt('');
        setExternalUrl('');
        setFeatured(false);
        setSections([]);
        setActiveSection(null);
        setIsDirty(false);
    };

    // Initial load for editing
    useEffect(() => {
        const fetchBlog = async () => {
            if (!isNew) {
                const blog = await getBlogById(Number(id));
                if (blog) {
                    setTitle(blog.title);
                    setExcerpt(blog.excerpt);
                    setCoverImage(blog.coverImage);
                    setCategory(blog.category);
                    setTags(blog.tags);
                    setReadTime(blog.readTime);
                    setPublishedAt(blog.publishedAt);
                    setExternalUrl(blog.externalUrl || '');
                    setFeatured(blog.featured || false);
                    setSections(ensureSectionIds(blog.contentSections));
                    setIsDirty(false);
                } else {
                    navigate('/admin');
                }
            } else {
                resetForm();
            }
            setLoading(false);
        };
        fetchBlog();
    }, [id, isNew, navigate]);

    // Warn user before leaving with unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    // Lock body scroll when preview modal is open
    useEffect(() => {
        if (showPreview) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = '0';
            document.body.style.right = '0';
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
        } else {
            const scrollY = document.body.style.top;
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            if (scrollY) {
                window.scrollTo(0, parseInt(scrollY || '0') * -1);
            }
        }
        return () => {
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
        };
    }, [showPreview]);

    // Auto-resize title textarea when content loads
    useEffect(() => {
        if (titleRef.current && title) {
            titleRef.current.style.height = 'auto';
            titleRef.current.style.height = titleRef.current.scrollHeight + 'px';
        }
    }, [title]);

    // Handlers
    const addSection = useCallback((type: BlogContentSection['type'], index?: number) => {
        const newSection: BlogContentSection = { id: generateSectionId(), type, content: '', caption: '' };

        if (index !== undefined) {
            setSections(prev => {
                const newSections = [...prev];
                newSections.splice(index + 1, 0, newSection);
                return newSections;
            });
            setActiveSection(index + 1);
        } else {
            setSections(prev => [...prev, newSection]);
            setActiveSection(sections.length);
            setTimeout(() => {
                contentEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
        setIsDirty(true);
    }, [sections.length]);

    const updateSection = (index: number, content: string, caption?: string) => {
        const newSections = [...sections];
        newSections[index] = { ...newSections[index], content, caption };
        setSections(newSections);
        setIsDirty(true);
    };

    const removeSection = (index: number) => {
        if (confirm('Delete this section?')) {
            setSections(sections.filter((_, i) => i !== index));
            setIsDirty(true);
        }
    };

    const handlePreview = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
            alert('Please add a title before previewing.');
            return;
        }
        setShowPreview(true);
    };

    const handlePublish = async () => {
        setSaving(true);

        const blogData = {
            title,
            excerpt,
            contentSections: sections,
            coverImage,
            category: category || 'Uncategorized',
            tags: tags,
            publishedAt: publishedAt || new Date().toISOString().split('T')[0],
            readTime: Number(readTime),
            externalUrl,
            featured,
            isVisible: true, // New blogs are visible by default
            author: {
                name: "Priyangshu Dutta",
                avatar: "/asset/profile/Normal-profile.png",
                bio: "Data Analyst passionate about transforming raw data into actionable insights and building intelligent solutions."
            }
        };

        try {
            if (isNew) {
                await createBlog(blogData);
            } else {
                await updateBlog(Number(id), blogData);
            }

            setIsDirty(false);
            setSaveSuccess(true);

            // Show success for 2 seconds then redirect
            setTimeout(() => {
                setShowPreview(false);
                setSaveSuccess(false);
                setSaving(false);
                navigate('/admin');
            }, 2000);
        } catch (error) {
            console.error('Failed to save blog:', error);
            alert('Failed to save. Please try again.');
            setSaving(false);
            setSaveSuccess(false);
        }
    };



    // Logic continues below



    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-primary-50/30">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-12 h-12 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
                    <div className="absolute inset-0 w-12 h-12 border-4 border-transparent rounded-full animate-ping border-t-primary-400 opacity-20"></div>
                </div>
                <span className="text-gray-500 font-medium">Loading editor...</span>
            </div>
        </div>
    );

    return (
        <>
            <PreviewModal
                showPreview={showPreview}
                setShowPreview={setShowPreview}
                readTime={readTime}
                handlePublish={handlePublish}
                saving={saving}
                saveSuccess={saveSuccess}
                coverImage={coverImage}
                title={title}
                excerpt={excerpt}
                publishedAt={publishedAt}
                tags={tags}
                sections={sections}
            />
            <form onSubmit={handlePreview} className="min-h-screen pb-32 bg-gradient-to-br from-gray-50/50 via-white to-primary-50/20">
                {/* Premium Sticky Header */}
                <div className="sticky top-0 bg-white/70 backdrop-blur-xl z-50 border-b border-gray-200/50 shadow-sm">
                    <div className="max-w-4xl mx-auto px-4 py-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => navigate('/admin')}
                                    className="p-2.5 hover:bg-gray-100 rounded-xl transition-all duration-200 group"
                                >
                                    <ArrowLeft size={20} className="text-gray-500 group-hover:text-gray-900 transition-colors" />
                                </button>
                                <div className="hidden sm:flex flex-col">
                                    <h1 className="text-lg font-bold text-gray-900">
                                        {isNew ? '✨ New Article' : '📝 Edit Article'}
                                    </h1>
                                    <span className="text-xs text-gray-400">
                                        {isDirty ? 'Unsaved changes' : 'All changes saved'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                {/* Stats Pills */}
                                <div className="hidden md:flex items-center gap-2">
                                    <span className="px-3 py-1.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                                        {sections.length} sections
                                    </span>
                                    <span className="px-3 py-1.5 bg-primary-50 rounded-full text-xs font-medium text-primary-600">
                                        {readTime} min read
                                    </span>
                                </div>

                                {/* Preview Button */}
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-medium rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-lg shadow-gray-900/20 hover:shadow-xl hover:shadow-gray-900/30 hover:-translate-y-0.5"
                                >
                                    <Eye size={18} />
                                    <span>Preview</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    {/* Gradient Line Accent */}
                    <div className="h-0.5 bg-gradient-to-r from-transparent via-primary-500/50 to-transparent"></div>
                </div>

                <div className="max-w-3xl mx-auto px-4 space-y-12 pt-8">
                    {/* Title & Excerpt Section */}
                    <motion.div
                        className="space-y-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="space-y-4">
                            <textarea
                                ref={titleRef}
                                value={title}
                                onChange={(e) => { setTitle(e.target.value); setIsDirty(true); }}
                                placeholder="Write an inspiring title..."
                                className="w-full text-4xl md:text-5xl font-serif font-bold text-gray-900 placeholder-gray-300 border-none focus:ring-0 bg-transparent p-0 leading-tight resize-none overflow-hidden"
                                rows={1}
                                required
                                onInput={(e) => {
                                    const target = e.target as HTMLTextAreaElement;
                                    target.style.height = 'auto';
                                    target.style.height = target.scrollHeight + 'px';
                                }}
                            />
                            <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-primary-300 rounded-full"></div>
                        </div>

                        <textarea
                            value={excerpt}
                            onChange={(e) => { setExcerpt(e.target.value); setIsDirty(true); }}
                            placeholder="Write a compelling excerpt that hooks your readers..."
                            rows={2}
                            className="w-full text-xl text-gray-600 placeholder-gray-300 border-none focus:ring-0 bg-transparent p-0 resize-none leading-relaxed"
                        />

                        {/* Cover Image Preview */}
                        {coverImage && (
                            <motion.div
                                className="relative rounded-2xl overflow-hidden shadow-xl group"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                            >
                                <img
                                    src={coverImage}
                                    alt="Cover preview"
                                    className="w-full h-48 object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <span className="absolute bottom-3 left-3 text-white/80 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                    Cover Image
                                </span>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Meta Details Card */}
                    <motion.div
                        className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg shadow-gray-200/50 border border-gray-100/50"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full"></span>
                                    Article Settings
                                </h3>
                                <div className="space-y-3">
                                    <div className="relative">
                                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
                                        <div className="relative">
                                            <select
                                                value={category}
                                                onChange={(e) => { setCategory(e.target.value); setIsDirty(true); }}
                                                className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-sm appearance-none cursor-pointer transition-all hover:bg-gray-100"
                                            >
                                                <option value="" disabled>Select Category</option>
                                                {CATEGORIES.map(c => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                                <option value="Other">Other</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Cover Image URL</label>
                                        <input
                                            type="text"
                                            value={coverImage}
                                            onChange={(e) => { setCoverImage(e.target.value); setIsDirty(true); }}
                                            className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                                            placeholder="Image URL"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                                        Additional Info
                                    </h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Read Time (min)</label>
                                            <input
                                                type="number"
                                                value={readTime}
                                                onChange={(e) => { setReadTime(Number(e.target.value)); setIsDirty(true); }}
                                                className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                                                min={1}
                                            />
                                        </div>

                                        <div className="relative">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Tags</label>
                                            <div className="space-y-2">
                                                <div className="flex flex-wrap gap-2">
                                                    {tags.map(tag => (
                                                        <span key={tag} className="bg-white border border-gray-200 px-2 py-1 rounded-md text-xs flex items-center gap-1 shadow-sm">
                                                            {tag}
                                                            <button type="button" onClick={() => { setTags(tags.filter(t => t !== tag)); setIsDirty(true); }} className="hover:text-red-500">
                                                                <X size={12} />
                                                            </button>
                                                        </span>
                                                    ))}
                                                </div>
                                                <div className="relative group">
                                                    <input
                                                        type="text"
                                                        value={tagInput}
                                                        onChange={(e) => {
                                                            setTagInput(e.target.value);
                                                            setShowTagSuggestions(true);
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' || e.key === ',') {
                                                                e.preventDefault();
                                                                if (tagInput.trim()) {
                                                                    const newTag = tagInput.trim().replace(',', '');
                                                                    if (!tags.includes(newTag)) {
                                                                        setTags([...tags, newTag]);
                                                                        setIsDirty(true);
                                                                    }
                                                                    setTagInput('');
                                                                    setShowTagSuggestions(false);
                                                                }
                                                            }
                                                        }}
                                                        onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
                                                        onFocus={() => setShowTagSuggestions(true)}
                                                        className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                                                        placeholder="Type tag and press Enter..."
                                                    />

                                                    {showTagSuggestions && (
                                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-100 shadow-lg rounded-lg max-h-48 overflow-y-auto z-50">
                                                            <div className="p-1">
                                                                {SUGGESTED_TAGS
                                                                    .filter(t => !tags.includes(t) && t.toLowerCase().includes(tagInput.toLowerCase()))
                                                                    .map(suggestion => (
                                                                        <button
                                                                            key={suggestion}
                                                                            type="button"
                                                                            onClick={() => {
                                                                                setTags([...tags, suggestion]);
                                                                                setTagInput('');
                                                                                setIsDirty(true);
                                                                            }}
                                                                            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 rounded-md text-gray-700 block transition-colors"
                                                                        >
                                                                            {suggestion}
                                                                        </button>
                                                                    ))}
                                                                {tagInput && !SUGGESTED_TAGS.some(t => t.toLowerCase().includes(tagInput.toLowerCase())) && (
                                                                    <div className="px-3 py-2 text-xs text-gray-400">Press Enter to add "{tagInput}"</div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Publish Date</label>
                                            <input
                                                type="date"
                                                value={publishedAt}
                                                onChange={(e) => { setPublishedAt(e.target.value); setIsDirty(true); }}
                                                className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">External URL (optional)</label>
                                            <input
                                                type="url"
                                                value={externalUrl}
                                                onChange={(e) => { setExternalUrl(e.target.value); setIsDirty(true); }}
                                                className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                                                placeholder="https://medium.com/your-article"
                                            />
                                        </div>

                                        <div className="flex items-center gap-2 pt-6">
                                            <input
                                                type="checkbox"
                                                checked={featured}
                                                onChange={(e) => { setFeatured(e.target.checked); setIsDirty(true); }}
                                                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 border-gray-300"
                                                id="featured"
                                            />
                                            <label htmlFor="featured" className="text-sm font-medium text-gray-700 cursor-pointer">Featured Article</label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Content Editor Separator */}
                    <div className="flex items-center gap-4 my-8">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Content</span>
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                    </div>

                    {/* Content Editor */}
                    <div className="space-y-2">
                        <Reorder.Group axis="y" values={sections} onReorder={setSections} className="space-y-2">
                            {sections.map((section, index) => (
                                <React.Fragment key={section.id || index}>
                                    <Reorder.Item value={section} className="relative group">
                                        {/* Drag Handle */}
                                        <div className="absolute -left-12 top-6 p-2 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
                                            <GripVertical size={20} />
                                        </div>

                                        {/* Delete Button — Desktop (absolute positioned) */}
                                        <button
                                            type="button"
                                            onClick={() => removeSection(index)}
                                            className="absolute -right-12 top-6 p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
                                        >
                                            <X size={20} />
                                        </button>

                                        {/* Delete Button — Mobile (inline) */}
                                        <div className="flex justify-end md:hidden mb-1">
                                            <button
                                                type="button"
                                                onClick={() => removeSection(index)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <div
                                            onClick={() => setActiveSection(index)}
                                            className={`transition-all duration-200 rounded-xl ${activeSection === index ? 'ring-2 ring-primary-100 ring-offset-4' : 'hover:bg-gray-50'}`}
                                        >
                                            {section.type === 'heading' && (
                                                <input
                                                    type="text"
                                                    value={section.content}
                                                    onChange={(e) => updateSection(index, e.target.value)}
                                                    className="w-full text-2xl font-bold font-serif text-gray-800 placeholder-gray-300 border-none focus:ring-0 bg-transparent px-4 py-3"
                                                    placeholder="Heading..."
                                                    autoFocus={activeSection === index}
                                                />
                                            )}

                                            {section.type === 'text' && (
                                                <RichTextEditor
                                                    value={section.content}
                                                    onChange={(val) => updateSection(index, val)}
                                                    placeholder="Tell your story..."
                                                    isActive={activeSection === index}
                                                    onFocus={() => setActiveSection(index)}
                                                />
                                            )}

                                            {section.type === 'quote' && (
                                                <div className="flex gap-4 px-4 py-3">
                                                    <div className="w-1 bg-primary-500 rounded-full"></div>
                                                    <textarea
                                                        value={section.content}
                                                        onChange={(e) => updateSection(index, e.target.value)}
                                                        rows={Math.max(2, section.content.split('\n').length)}
                                                        className="w-full text-xl italic font-serif text-gray-800 placeholder-gray-300 border-none focus:ring-0 bg-transparent p-0 resize-none"
                                                        placeholder="Pull quote..."
                                                        autoFocus={activeSection === index}
                                                    />
                                                </div>
                                            )}

                                            {section.type === 'image' && (
                                                <div
                                                    className={`p-4 space-y-3 bg-gray-50 rounded-xl border-2 border-dashed transition-all ${section.content ? 'border-gray-200' : 'border-gray-300 hover:border-primary-400'
                                                        }`}
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        e.currentTarget.classList.add('border-primary-500', 'bg-primary-50');
                                                    }}
                                                    onDragLeave={(e) => {
                                                        e.preventDefault();
                                                        e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');
                                                    }}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');
                                                        const file = e.dataTransfer.files[0];
                                                        if (file && file.type.startsWith('image/')) {
                                                            const reader = new FileReader();
                                                            reader.onload = (event) => {
                                                                updateSection(index, event.target?.result as string, section.caption);
                                                                setIsDirty(true);
                                                            };
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }}
                                                >
                                                    {!section.content ? (
                                                        <div className="text-center py-8">
                                                            <Image size={32} className="mx-auto text-gray-300 mb-3" />
                                                            <p className="text-sm text-gray-500 mb-2">Drag & drop an image here</p>
                                                            <p className="text-xs text-gray-400 mb-4">or</p>
                                                            <div className="flex gap-2 justify-center items-center max-w-md mx-auto">
                                                                <input
                                                                    type="text"
                                                                    value={section.content}
                                                                    onChange={(e) => updateSection(index, e.target.value, section.caption)}
                                                                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                                                                    placeholder="Paste image URL..."
                                                                />
                                                                <label className="px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-lg cursor-pointer hover:bg-primary-600 transition-colors">
                                                                    Browse
                                                                    <input
                                                                        type="file"
                                                                        accept="image/*"
                                                                        className="hidden"
                                                                        onChange={(e) => {
                                                                            const file = e.target.files?.[0];
                                                                            if (file) {
                                                                                const reader = new FileReader();
                                                                                reader.onload = (event) => {
                                                                                    updateSection(index, event.target?.result as string, section.caption);
                                                                                    setIsDirty(true);
                                                                                };
                                                                                reader.readAsDataURL(file);
                                                                            }
                                                                        }}
                                                                    />
                                                                </label>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="relative rounded-lg overflow-hidden h-48 bg-gray-200 group">
                                                                <img src={section.content} alt="" className="w-full h-full object-cover" />
                                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                                    <label className="px-3 py-1.5 bg-white text-gray-700 text-sm font-medium rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                                                                        Replace
                                                                        <input
                                                                            type="file"
                                                                            accept="image/*"
                                                                            className="hidden"
                                                                            onChange={(e) => {
                                                                                const file = e.target.files?.[0];
                                                                                if (file) {
                                                                                    const reader = new FileReader();
                                                                                    reader.onload = (event) => {
                                                                                        updateSection(index, event.target?.result as string, section.caption);
                                                                                        setIsDirty(true);
                                                                                    };
                                                                                    reader.readAsDataURL(file);
                                                                                }
                                                                            }}
                                                                        />
                                                                    </label>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => updateSection(index, '', section.caption)}
                                                                        className="px-3 py-1.5 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                value={section.caption || ''}
                                                                onChange={(e) => updateSection(index, section.content, e.target.value)}
                                                                className="w-full text-center text-sm text-gray-500 bg-transparent border-none focus:ring-0 p-0"
                                                                placeholder="Add a caption (optional)"
                                                            />
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </Reorder.Item>

                                    <QuickActions index={index} onAddSection={addSection} />
                                </React.Fragment>
                            ))}
                        </Reorder.Group>

                        {/* Bottom Add Buttons */}
                        <div ref={contentEndRef} className={`py-10 text-center ${sections.length > 0 ? 'opacity-50 hover:opacity-100' : 'opacity-100'}`}>
                            <p className="text-sm text-gray-400 mb-4 uppercase tracking-widest font-semibold text-[10px]">Add Content</p>
                            <div className="flex justify-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => addSection('text')}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-400 group-hover:border-primary-500 group-hover:text-primary-500 transition-all">
                                        <Type size={20} />
                                    </div>
                                    <span className="text-xs text-gray-400 group-hover:text-primary-600">Text</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => addSection('heading')}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-400 group-hover:border-primary-500 group-hover:text-primary-500 transition-all">
                                        <Heading size={20} />
                                    </div>
                                    <span className="text-xs text-gray-400 group-hover:text-primary-600">Heading</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => addSection('image')}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-400 group-hover:border-primary-500 group-hover:text-primary-500 transition-all">
                                        <Image size={20} />
                                    </div>
                                    <span className="text-xs text-gray-400 group-hover:text-primary-600">Image</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => addSection('quote')}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-400 group-hover:border-primary-500 group-hover:text-primary-500 transition-all">
                                        <Quote size={20} />
                                    </div>
                                    <span className="text-xs text-gray-400 group-hover:text-primary-600">Quote</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div> 
            </form>
        </>
    );
};

export default BlogEditor;
