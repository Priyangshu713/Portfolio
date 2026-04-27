import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, Check, BookOpen, Award, GraduationCap, Upload, X, Image } from 'lucide-react';
import { StoryItem, getStoryItemById, createStoryItem, updateStoryItem, uploadCertificateImage } from '../../lib/storyStorage';

const TYPE_OPTIONS: { value: StoryItem['type']; label: string }[] = [
    { value: 'journey', label: 'Journey' },
    { value: 'course', label: 'Course' },
    { value: 'achievement', label: 'Achievement' },
];

const ICON_OPTIONS: { value: StoryItem['icon']; label: string; icon: React.ReactNode }[] = [
    { value: 'book', label: 'Book', icon: <BookOpen size={18} /> },
    { value: 'award', label: 'Award', icon: <Award size={18} /> },
    { value: 'graduation', label: 'Graduation', icon: <GraduationCap size={18} /> },
];

const StoryEditor: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const isEditing = Boolean(id);

    const [type, setType] = useState<StoryItem['type']>((searchParams.get('type') as StoryItem['type']) || 'journey');
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [year, setYear] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState<StoryItem['icon']>('book');
    const [certificate, setCertificate] = useState('');
    const [sortOrder, setSortOrder] = useState(0);

    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        if (isEditing && id) {
            const load = async () => {
                const item = await getStoryItemById(parseInt(id));
                if (item) {
                    setType(item.type);
                    setTitle(item.title);
                    setSubtitle(item.subtitle);
                    setYear(item.year);
                    setDescription(item.description);
                    setIcon(item.icon);
                    setCertificate(item.certificate || '');
                    setSortOrder(item.sortOrder);
                }
                setLoading(false);
            };
            load();
        }
    }, [id, isEditing]);

    const handleFileUpload = useCallback(async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (JPG, PNG, etc.)');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert('File too large. Maximum 10MB.');
            return;
        }
        try {
            setUploading(true);
            const url = await uploadCertificateImage(file);
            setCertificate(url);
        } catch (err) {
            alert('Upload failed: ' + (err instanceof Error ? err.message : String(err)));
        } finally {
            setUploading(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileUpload(file);
    }, [handleFileUpload]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setDragActive(false);
    }, []);

    const handleSave = async () => {
        if (!title.trim() || !subtitle.trim()) {
            alert('Please fill in Title and Subtitle.');
            return;
        }

        setSaving(true);

        const data = {
            type,
            title: title.trim(),
            subtitle: subtitle.trim(),
            year: year.trim(),
            description: description.trim(),
            icon,
            certificate: certificate.trim() || undefined,
            sortOrder,
            isVisible: true,
        };

        if (isEditing && id) {
            await updateStoryItem(parseInt(id), data);
        } else {
            await createStoryItem(data);
        }

        setSaving(false);
        setSaved(true);
        setTimeout(() => navigate('/admin/story'), 800);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/story')}
                        className="group flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isEditing ? 'Edit Item' : 'Add Item'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {isEditing ? 'Update the story item details' : 'Add a new item to your story'}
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
                            <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                                <Check size={20} /> Saved!
                            </motion.span>
                        ) : (
                            <motion.span key="save" initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                                <Save size={20} /> {saving ? 'Saving...' : 'Save'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>

            {/* Form */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as StoryItem['type'])}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all bg-white"
                        >
                            {TYPE_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Icon */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                        <div className="flex gap-2">
                            {ICON_OPTIONS.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setIcon(opt.value)}
                                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${icon === opt.value
                                            ? 'border-primary-500 bg-primary-50 text-primary-600'
                                            : 'border-gray-200 hover:border-gray-300 text-gray-500'
                                        }`}
                                >
                                    {opt.icon}
                                    <span className="text-sm font-medium">{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Bachelor of Computer Applications"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Subtitle (Company/Platform) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            {type === 'journey' ? 'Company / Institution' : 'Platform / Issuer'} *
                        </label>
                        <input
                            type="text"
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            placeholder={type === 'journey' ? 'e.g., Google' : 'e.g., Udemy'}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Year */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Year / Duration</label>
                        <input
                            type="text"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            placeholder="e.g., 2024 - 2025"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Brief description of this item..."
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                        />
                    </div>

                    {/* Certificate — Drag & Drop + URL */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Certificate</label>

                        {certificate && certificate !== 'pending' ? (
                            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                <div className="w-40 h-28 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                                    <img src={certificate} alt="Certificate preview" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-gray-700 font-medium mb-1">Certificate uploaded</p>
                                    <p className="text-xs text-gray-400 truncate mb-3">{certificate}</p>
                                    <div className="flex gap-2">
                                        <label className="text-xs px-3 py-1.5 bg-primary-50 text-primary-600 rounded-lg cursor-pointer hover:bg-primary-100 transition-colors">
                                            Replace
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const f = e.target.files?.[0];
                                                    if (f) handleFileUpload(f);
                                                }}
                                            />
                                        </label>
                                        <button
                                            onClick={() => setCertificate('')}
                                            className="text-xs px-3 py-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
                                        >
                                            Remove
                                        </button>
                                        <button
                                            onClick={() => setCertificate('pending')}
                                            className="text-xs px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors"
                                        >
                                            Mark Pending
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : uploading ? (
                            <div className="flex items-center justify-center p-8 border-2 border-primary-200 rounded-xl bg-primary-50">
                                <div className="flex items-center gap-3 text-primary-600">
                                    <div className="w-5 h-5 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-sm font-medium">Uploading certificate...</span>
                                </div>
                            </div>
                        ) : (
                            <div
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all ${dragActive
                                        ? 'border-primary-400 bg-primary-50'
                                        : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                                    }`}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) handleFileUpload(f);
                                    }}
                                />
                                <div className="flex flex-col items-center gap-2">
                                    {certificate === 'pending' ? (
                                        <>
                                            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                                                <Image size={24} className="text-amber-500" />
                                            </div>
                                            <p className="text-sm font-medium text-amber-600">Marked as "Pending"</p>
                                            <p className="text-xs text-gray-400">Drop an image to upload, or</p>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setCertificate(''); }}
                                                className="text-xs text-red-500 hover:text-red-600 underline"
                                            >
                                                Clear pending status
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Upload size={24} className="text-gray-400" />
                                            </div>
                                            <p className="text-sm font-medium text-gray-600">
                                                Drop certificate image here, or click to browse
                                            </p>
                                            <p className="text-xs text-gray-400">JPG, PNG up to 10MB</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* URL input fallback */}
                        <div className="mt-3 flex items-center gap-2">
                            <span className="text-xs text-gray-400">or paste URL:</span>
                            <input
                                type="text"
                                value={certificate === 'pending' ? 'pending' : certificate}
                                onChange={(e) => setCertificate(e.target.value)}
                                placeholder="https://... or type 'pending'"
                                className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                            />
                            {certificate && (
                                <button onClick={() => setCertificate('')} className="text-gray-400 hover:text-red-500 transition-colors">
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Sort Order */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Sort Order</label>
                        <input
                            type="number"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                        <p className="text-xs text-gray-400 mt-1">Lower numbers appear first (0, 1, 2...)</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StoryEditor;
