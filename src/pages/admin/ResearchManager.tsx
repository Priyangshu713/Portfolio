import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Eye, EyeOff, Plus, FileText, ExternalLink } from 'lucide-react';
import {
    ResearchPaper, getAllResearchPapers, deleteResearchPaper, toggleResearchPaperVisibility,
} from '../../lib/researchStorage';

const statusColors: Record<string, string> = {
    published: 'bg-green-100 text-green-700',
    under_review: 'bg-yellow-100 text-yellow-700',
    in_progress: 'bg-blue-100 text-blue-700',
};

const statusLabels: Record<string, string> = {
    published: 'Published',
    under_review: 'Under Review',
    in_progress: 'In Progress',
};

const ResearchManager: React.FC = () => {
    const [papers, setPapers] = useState<ResearchPaper[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const loadData = async () => {
        setLoading(true);
        const data = await getAllResearchPapers();
        setPapers(data);
        setLoading(false);
    };

    useEffect(() => { loadData(); }, []);

    const handleDelete = async (id: number) => {
        if (confirm('Delete this research paper? This cannot be undone.')) {
            await deleteResearchPaper(id);
            setPapers(prev => prev.filter(p => p.id !== id));
        }
    };

    const handleToggle = async (paper: ResearchPaper) => {
        const ok = await toggleResearchPaperVisibility(paper.id, !paper.isVisible);
        if (ok) setPapers(prev => prev.map(p => p.id === paper.id ? { ...p, isVisible: !p.isVisible } : p));
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading research papers...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Research Papers</h1>
                    <p className="text-gray-500 mt-2">Manage your research publications</p>
                </div>
                <button
                    onClick={() => navigate('/admin/research/new')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                >
                    <Plus size={20} /> Add Paper
                </button>
            </div>

            <div className="space-y-4">
                {papers.map((paper, idx) => (
                    <motion.div
                        key={paper.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={`bg-white rounded-xl border p-5 transition-all ${!paper.isVisible ? 'opacity-60 border-gray-200' : 'border-gray-100'}`}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2">
                                    <FileText size={18} className="text-primary-500 flex-shrink-0" />
                                    <h3 className="font-semibold text-gray-900 text-lg truncate">{paper.title}</h3>
                                </div>
                                <div className="flex items-center gap-3 mb-3 text-sm text-gray-500">
                                    <span>{paper.journal}</span>
                                    <span>•</span>
                                    <span>{paper.year}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[paper.status] || 'bg-gray-100 text-gray-600'}`}>
                                        {statusLabels[paper.status] || paper.status}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 line-clamp-2">{paper.abstract}</p>
                                <div className="flex flex-wrap gap-1.5 mt-3">
                                    {paper.tags.slice(0, 5).map((tag, i) => (
                                        <span key={i} className="px-2 py-0.5 rounded-full bg-primary-50 text-primary-600 text-xs">{tag}</span>
                                    ))}
                                    {paper.tags.length > 5 && <span className="text-xs text-gray-400">+{paper.tags.length - 5}</span>}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                                {paper.link && (
                                    <a href={paper.link} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                                        <ExternalLink size={16} />
                                    </a>
                                )}
                                <button onClick={() => handleToggle(paper)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                                    {paper.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                                </button>
                                <button onClick={() => navigate(`/admin/research/${paper.id}/edit`)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500">
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDelete(paper.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {papers.length === 0 && (
                    <div className="text-center py-16 text-gray-400">
                        <FileText size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No research papers yet. Click "Add Paper" to create one.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResearchManager;
