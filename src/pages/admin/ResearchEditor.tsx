import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X, Upload, ImageIcon } from 'lucide-react';
import { ResearchPaper, getResearchPaperById, createResearchPaper, updateResearchPaper, uploadResearchFigure } from '../../lib/researchStorage';

const ResearchEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const isNew = !id || id === 'new';
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [journal, setJournal] = useState('');
    const [status, setStatus] = useState<ResearchPaper['status']>('in_progress');
    const [abstract, setAbstract] = useState('');
    const [authors, setAuthors] = useState<string[]>(['']);
    const [year, setYear] = useState(new Date().getFullYear());
    const [link, setLink] = useState('');
    const [doi, setDoi] = useState('');
    const [pdfDownload, setPdfDownload] = useState('');
    const [problemStatement, setProblemStatement] = useState('');
    const [keyContribution, setKeyContribution] = useState('');
    const [impact, setImpact] = useState('');
    const [tags, setTags] = useState('');
    const [datasetSize, setDatasetSize] = useState('');
    const [figures, setFigures] = useState<{ image: string; caption: string }[]>([]);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(!isNew);
    const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
    const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (!isNew) {
            getResearchPaperById(Number(id)).then(paper => {
                if (paper) {
                    setTitle(paper.title);
                    setJournal(paper.journal);
                    setStatus(paper.status);
                    setAbstract(paper.abstract);
                    setAuthors(paper.authors.length > 0 ? paper.authors : ['']);
                    setYear(paper.year);
                    setLink(paper.link || '');
                    setDoi(paper.doi || '');
                    setPdfDownload(paper.pdfDownload || '');
                    setProblemStatement(paper.problemStatement);
                    setKeyContribution(paper.keyContribution);
                    setImpact(paper.impact);
                    setTags(paper.tags.join(', '));
                    setDatasetSize(paper.datasetSize || '');
                    setFigures(paper.figures);
                }
                setLoading(false);
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const addAuthor = () => setAuthors(prev => [...prev, '']);
    const removeAuthor = (i: number) => setAuthors(prev => prev.filter((_, idx) => idx !== i));
    const updateAuthor = (i: number, val: string) => setAuthors(prev => prev.map((a, idx) => idx === i ? val : a));

    const addFigure = () => setFigures(prev => [...prev, { image: '', caption: '' }]);
    const removeFigure = (i: number) => setFigures(prev => prev.filter((_, idx) => idx !== i));
    const updateFigure = (i: number, field: 'image' | 'caption', val: string) =>
        setFigures(prev => prev.map((f, idx) => idx === i ? { ...f, [field]: val } : f));

    // Image upload handlers
    const handleFigureFile = useCallback(async (index: number, file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (PNG, JPG, WEBP, etc.)');
            return;
        }
        try {
            setUploadingIdx(index);
            const publicUrl = await uploadResearchFigure(file);
            setFigures(prev => prev.map((f, idx) => idx === index ? { ...f, image: publicUrl } : f));
        } catch (err) {
            console.error('Upload error:', err);
            alert('Failed to upload image. Make sure the "research-figures" storage bucket exists in Supabase.');
        } finally {
            setUploadingIdx(null);
        }
    }, []);

    const handleFigureDragOver = useCallback((e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.stopPropagation();
        setDraggingIdx(index);
    }, []);

    const handleFigureDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDraggingIdx(null);
    }, []);

    const handleFigureDrop = useCallback((e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.stopPropagation();
        setDraggingIdx(null);
        const file = e.dataTransfer.files[0];
        if (file) handleFigureFile(index, file);
    }, [handleFigureFile]);

    const handleFigureFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const file = e.target.files?.[0];
        if (file) handleFigureFile(index, file);
    }, [handleFigureFile]);

    const handleSave = async () => {
        if (!title.trim() || !journal.trim()) return;
        setSaving(true);
        const paperData: Omit<ResearchPaper, 'id'> = {
            title: title.trim(), journal: journal.trim(), status, abstract,
            authors: authors.filter(a => a.trim()), year,
            link: link || undefined, doi: doi || undefined,
            pdfDownload: pdfDownload || undefined,
            problemStatement, keyContribution, impact,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
            datasetSize: datasetSize || undefined,
            figures: figures.filter(f => f.image || f.caption),
            sortOrder: 0, isVisible: true,
        };

        try {
            if (isNew) {
                const created = await createResearchPaper(paperData);
                if (created) navigate('/admin/research');
                else alert('Failed to create paper');
            } else {
                const ok = await updateResearchPaper(Number(id), paperData);
                if (ok) navigate('/admin/research');
                else alert('Failed to update paper');
            }
        } catch (err) { alert('Error: ' + String(err)); }
        setSaving(false);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    return (
        <div className="max-w-3xl mx-auto">
            <button onClick={() => navigate('/admin/research')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
                <ArrowLeft size={18} /> Back to Research
            </button>

            <h1 className="text-3xl font-bold text-gray-900 mb-8">{isNew ? 'Add Research Paper' : 'Edit Research Paper'}</h1>

            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
                {/* Title & Journal */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Paper title"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Journal *</label>
                        <input type="text" value={journal} onChange={(e) => setJournal(e.target.value)} placeholder="e.g., Springer"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                        <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                        <select value={status} onChange={(e) => setStatus(e.target.value as ResearchPaper['status'])}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none">
                            <option value="in_progress">In Progress</option>
                            <option value="under_review">Under Review</option>
                            <option value="published">Published</option>
                        </select>
                    </div>
                </div>

                {/* Abstract */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Abstract</label>
                    <textarea value={abstract} onChange={(e) => setAbstract(e.target.value)} rows={4} placeholder="Paper abstract..."
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-y" />
                </div>

                {/* Authors */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Authors</label>
                    {authors.map((author, i) => (
                        <div key={i} className="flex gap-2 mb-2">
                            <input type="text" value={author} onChange={(e) => updateAuthor(i, e.target.value)} placeholder={`Author ${i + 1}`}
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                            {authors.length > 1 && (
                                <button onClick={() => removeAuthor(i)} className="p-2.5 text-gray-400 hover:text-red-500"><X size={16} /></button>
                            )}
                        </div>
                    ))}
                    <button onClick={addAuthor} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                        <Plus size={14} /> Add Author
                    </button>
                </div>

                {/* Impact Fields */}
                <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Problem Statement</label>
                        <textarea value={problemStatement} onChange={(e) => setProblemStatement(e.target.value)} rows={2}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-y" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Key Contribution</label>
                        <textarea value={keyContribution} onChange={(e) => setKeyContribution(e.target.value)} rows={2}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-y" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Impact</label>
                        <textarea value={impact} onChange={(e) => setImpact(e.target.value)} rows={2}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-y" />
                    </div>
                </div>

                {/* Tags & Dataset */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
                        <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="ML, Python, AI"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Dataset Size</label>
                        <input type="text" value={datasetSize} onChange={(e) => setDatasetSize(e.target.value)} placeholder="e.g., 100K+ Records"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                </div>

                {/* Links */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Paper Link</label>
                        <input type="text" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..."
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">DOI</label>
                        <input type="text" value={doi} onChange={(e) => setDoi(e.target.value)} placeholder="10.xxxx/..."
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">PDF Download Path</label>
                        <input type="text" value={pdfDownload} onChange={(e) => setPdfDownload(e.target.value)} placeholder="/research/paper.pdf"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                </div>

                {/* Figures with Drag & Drop Upload */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Figures</label>
                    <div className="space-y-4">
                        {figures.map((fig, i) => (
                            <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                                <div className="flex items-start justify-between">
                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Figure {i + 1}</span>
                                    <button onClick={() => removeFigure(i)} className="p-1 text-gray-400 hover:text-red-500 transition-colors" title="Remove figure">
                                        <X size={16} />
                                    </button>
                                </div>

                                {/* Image Drop Zone */}
                                <div
                                    onDragOver={(e) => handleFigureDragOver(e, i)}
                                    onDragLeave={handleFigureDragLeave}
                                    onDrop={(e) => handleFigureDrop(e, i)}
                                    onClick={() => fileInputRefs.current[i]?.click()}
                                    className={`relative border-2 border-dashed rounded-xl cursor-pointer transition-all overflow-hidden ${draggingIdx === i
                                            ? 'border-primary-500 bg-primary-50 scale-[1.01]'
                                            : fig.image
                                                ? 'border-gray-200 bg-white hover:border-gray-300'
                                                : 'border-gray-300 bg-white hover:border-primary-400 hover:bg-primary-50/30'
                                        }`}
                                >
                                    <input
                                        ref={(el) => { fileInputRefs.current[i] = el; }}
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFigureFileSelect(e, i)}
                                        className="hidden"
                                    />

                                    {uploadingIdx === i ? (
                                        <div className="flex flex-col items-center justify-center py-8">
                                            <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-2" />
                                            <p className="text-sm text-gray-500">Uploading...</p>
                                        </div>
                                    ) : fig.image ? (
                                        <div className="flex items-center gap-4 p-3">
                                            <div className="w-32 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                                                <img src={fig.image} alt={`Figure ${i + 1}`} className="w-full h-full object-contain" />
                                            </div>
                                            <div className="flex-1 min-w-0 text-left">
                                                <p className="text-sm font-medium text-gray-700 truncate">{fig.image.split('/').pop()}</p>
                                                <p className="text-xs text-gray-400 mt-1">Click or drag a new image to replace</p>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); updateFigure(i, 'image', ''); }}
                                                    className="mt-2 text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
                                                >
                                                    <X size={12} /> Remove image
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-6">
                                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                                                {draggingIdx === i ? <Upload size={20} className="text-primary-500" /> : <ImageIcon size={20} className="text-gray-400" />}
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                {draggingIdx === i ? 'Drop image here' : 'Drag & drop an image or click to browse'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 5MB</p>
                                        </div>
                                    )}
                                </div>

                                {/* Caption */}
                                <input
                                    type="text"
                                    value={fig.caption}
                                    onChange={(e) => updateFigure(i, 'caption', e.target.value)}
                                    placeholder="Figure caption (e.g., 'Correlation Matrix')"
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                />
                            </div>
                        ))}
                    </div>
                    <button onClick={addFigure} className="mt-3 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                        <Plus size={14} /> Add Figure
                    </button>
                </div>

                <button onClick={handleSave} disabled={saving || !title.trim() || !journal.trim()}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
                    <Save size={18} /> {saving ? 'Saving...' : isNew ? 'Create Paper' : 'Update Paper'}
                </button>
            </div>
        </div>
    );
};

export default ResearchEditor;
