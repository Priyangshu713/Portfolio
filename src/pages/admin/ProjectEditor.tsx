import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Check, Image, Link as LinkIcon, Github, Zap, Tag, X, Plus, Star, Upload } from 'lucide-react';
import { Project, ProjectMetric } from '../../types';
import { getProjectById, createProject, updateProject, uploadProjectImage } from '../../lib/projectStorage';

// Predefined badge options
const BADGE_OPTIONS = [
    { value: '', label: 'No Badge' },
    { value: '🔥 HOT', label: '🔥 HOT' },
    { value: 'NEW', label: '🆕 NEW' },
    { value: '⭐ TOP', label: '⭐ TOP' },
    { value: '🚀 TRENDING', label: '🚀 TRENDING' },
    { value: '💡 INNOVATIVE', label: '💡 INNOVATIVE' },
    { value: '🏆 AWARD', label: '🏆 AWARD' },
    { value: '🎯 FEATURED', label: '🎯 FEATURED' },
];

const ProjectEditor: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [link, setLink] = useState('');
    const [github, setGithub] = useState('');
    const [impact, setImpact] = useState('');
    const [metrics, setMetrics] = useState<ProjectMetric[]>([]);
    const [featured, setFeatured] = useState(false);
    const [badge, setBadge] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load existing project for editing
    useEffect(() => {
        if (isEditing && id) {
            const load = async () => {
                const project = await getProjectById(parseInt(id));
                if (project) {
                    setTitle(project.title);
                    setDescription(project.description);
                    setImage(project.image);
                    setTags(project.tags);
                    setLink(project.link);
                    setGithub(project.github);
                    setImpact(project.impact || '');
                    setMetrics(project.metrics || []);
                    setFeatured(project.featured || false);
                    setBadge(project.badge || '');
                }
                setLoading(false);
            };
            load();
        }
    }, [id, isEditing]);

    const handleAddTag = () => {
        const tag = tagInput.trim();
        if (tag && !tags.includes(tag)) {
            setTags([...tags, tag]);
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags.filter(t => t !== tagToRemove));
    };

    const handleTagKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag();
        }
    };

    const handleAddMetric = () => {
        setMetrics([...metrics, { label: '', value: '' }]);
    };

    const handleUpdateMetric = (index: number, field: 'label' | 'value', val: string) => {
        const updated = [...metrics];
        updated[index][field] = val;
        setMetrics(updated);
    };

    // File handling for drag-and-drop / click-to-upload
    const [uploading, setUploading] = useState(false);

    const handleFile = useCallback(async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (PNG, JPG, WEBP, etc.)');
            return;
        }
        try {
            setUploading(true);
            const publicUrl = await uploadProjectImage(file);
            setImage(publicUrl);
        } catch (err) {
            console.error('Upload error:', err);
            alert('Failed to upload image. Please try again.');
        } finally {
            setUploading(false);
        }
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    }, [handleFile]);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    }, [handleFile]);

    const handleRemoveMetric = (index: number) => {
        setMetrics(metrics.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        if (!title.trim() || !description.trim() || !image) {
            alert('Please fill in Title, Description, and Cover Image.');
            return;
        }

        setSaving(true);

        const projectData: Omit<Project, 'id'> = {
            title: title.trim(),
            description: description.trim(),
            image: image.trim(),
            tags,
            link: link.trim(),
            github: github.trim(),
            impact: impact.trim() || undefined,
            metrics: metrics.filter(m => m.label && m.value),
            featured,
            badge: badge || undefined,
            isVisible: true,
        };

        if (isEditing && id) {
            await updateProject(parseInt(id), projectData);
        } else {
            await createProject(projectData);
        }

        setSaving(false);
        setSaved(true);

        setTimeout(() => {
            navigate('/admin/projects');
        }, 1200);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading project...</div>;

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/projects')}
                        className="group flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeft size={20} className="text-gray-500 group-hover:text-gray-900 transition-colors" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isEditing ? 'Edit Project' : 'Add Project'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {isEditing ? 'Update the project details' : 'Add a new project to your portfolio'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleSave}
                    disabled={saving || saved}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium shadow-lg transition-all ${saved
                        ? 'bg-green-500 text-white shadow-green-500/30'
                        : 'bg-primary-600 text-white shadow-primary-500/30 hover:bg-primary-700'
                        } ${saving ? 'opacity-70 cursor-wait' : ''}`}
                >
                    <AnimatePresence mode="wait">
                        {saved ? (
                            <motion.span
                                key="check"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="flex items-center gap-2"
                            >
                                <Check size={20} />
                                Saved!
                            </motion.span>
                        ) : (
                            <motion.span
                                key="save"
                                initial={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Save size={20} />
                                {saving ? 'Saving...' : 'Save Project'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>

            {/* Form */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Title */}
                    <div className="md:col-span-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Star size={16} />
                            Project Title *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Interactive Sales Intelligence Dashboard"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Cover Image */}
                    <div className="md:col-span-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Image size={16} />
                            Cover Image *
                        </label>

                        {/* Drag & Drop Zone */}
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${isDragging
                                ? 'border-primary-500 bg-primary-50 scale-[1.01]'
                                : image
                                    ? 'border-gray-200 bg-gray-50 hover:border-gray-300'
                                    : 'border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50/50'
                                }`}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileSelect}
                                className="hidden"
                            />

                            {image ? (
                                <div className="flex items-center gap-4">
                                    <div className="w-40 h-24 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                                        <img src={image} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-medium text-gray-700 truncate max-w-xs">
                                            {image}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">Click or drag a new image to replace</p>
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); setImage(''); }}
                                            className="mt-2 text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
                                        >
                                            <X size={12} /> Remove image
                                        </button>
                                    </div>
                                </div>
                            ) : uploading ? (
                                <div className="py-6">
                                    <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                    <p className="text-sm font-medium text-primary-600">Uploading image...</p>
                                </div>
                            ) : (
                                <div className="py-4">
                                    <Upload size={32} className={`mx-auto mb-3 ${isDragging ? 'text-primary-500' : 'text-gray-400'}`} />
                                    <p className="text-sm font-medium text-gray-600">
                                        {isDragging ? 'Drop your image here!' : 'Drag & drop an image here'}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">or click to browse • PNG, JPG, WEBP</p>
                                </div>
                            )}
                        </div>

                        {/* OR divider + URL input */}
                        <div className="flex items-center gap-3 my-3">
                            <div className="flex-1 border-t border-gray-200" />
                            <span className="text-xs text-gray-400 font-medium">OR paste a URL</span>
                            <div className="flex-1 border-t border-gray-200" />
                        </div>
                        <input
                            type="text"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                            placeholder="/certificates/Project1.png or https://..."
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
                        />
                    </div>

                    {/* Live Link */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <LinkIcon size={16} />
                            Live Demo URL
                        </label>
                        <input
                            type="url"
                            value={link}
                            onChange={(e) => setLink(e.target.value)}
                            placeholder="https://your-project.vercel.app"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* GitHub */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Github size={16} />
                            GitHub URL
                        </label>
                        <input
                            type="url"
                            value={github}
                            onChange={(e) => setGithub(e.target.value)}
                            placeholder="https://github.com/username/repo"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Impact */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Zap size={16} />
                            Impact Label
                        </label>
                        <input
                            type="text"
                            value={impact}
                            onChange={(e) => setImpact(e.target.value)}
                            placeholder="e.g. 97% Accuracy, Live Dashboard"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Badge */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            🏷️ Badge
                        </label>
                        <select
                            value={badge}
                            onChange={(e) => setBadge(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all bg-white appearance-none cursor-pointer"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
                        >
                            {BADGE_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Description */}
                <div className="mt-6">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Description *
                    </label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="A brief description of the project..."
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-y"
                    />
                </div>

                {/* Tags */}
                <div className="mt-6">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <Tag size={16} />
                        Tags
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {tags.map(tag => (
                            <span key={tag} className="flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                                {tag}
                                <button onClick={() => handleRemoveTag(tag)} className="text-primary-400 hover:text-red-500 transition-colors">
                                    <X size={14} />
                                </button>
                            </span>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagKeyDown}
                            placeholder="Type a tag and press Enter"
                            className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
                        />
                        <button
                            type="button"
                            onClick={handleAddTag}
                            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all text-sm"
                        >
                            Add
                        </button>
                    </div>
                </div>

                {/* Metrics */}
                <div className="mt-6">
                    <label className="text-sm font-medium text-gray-700 mb-3 flex items-center justify-between">
                        <span>Metrics</span>
                        <button
                            type="button"
                            onClick={handleAddMetric}
                            className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
                        >
                            <Plus size={14} />
                            Add Metric
                        </button>
                    </label>
                    {metrics.map((metric, index) => (
                        <div key={index} className="flex items-center gap-3 mb-2">
                            <input
                                type="text"
                                value={metric.label}
                                onChange={(e) => handleUpdateMetric(index, 'label', e.target.value)}
                                placeholder="Label (e.g. Accuracy)"
                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
                            />
                            <input
                                type="text"
                                value={metric.value}
                                onChange={(e) => handleUpdateMetric(index, 'value', e.target.value)}
                                placeholder="Value (e.g. 97%)"
                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveMetric(index)}
                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Featured Toggle */}
                <div className="mt-6 flex items-center gap-8">
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                            ✨ Featured
                        </label>
                        <button
                            type="button"
                            onClick={() => setFeatured(!featured)}
                            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${featured ? 'bg-purple-500' : 'bg-gray-200'
                                }`}
                        >
                            <span
                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${featured ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>
                </div>

                {/* Preview */}
                {title && (
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <h3 className="text-sm font-medium text-gray-500 mb-4">Preview</h3>
                        <div className="bg-gray-50 rounded-xl p-6">
                            <div className="flex items-start gap-4">
                                {image && (
                                    <div className="w-24 h-16 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                                        <img src={image} alt={title} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                    </div>
                                )}
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-gray-900">{title}</h4>
                                        {featured && <span className="text-xs text-purple-600">✨ Featured</span>}
                                        {badge && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{badge}</span>}
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2">{description}</p>
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {tags.map(tag => (
                                            <span key={tag} className="px-2 py-0.5 bg-gray-200 text-gray-600 rounded text-xs">{tag}</span>
                                        ))}
                                    </div>
                                    {impact && (
                                        <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                                            <Zap size={12} />
                                            {impact}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectEditor;
