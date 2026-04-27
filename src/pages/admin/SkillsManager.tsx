import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Eye, EyeOff, Plus, ChevronDown, ChevronRight, Layers } from 'lucide-react';
import {
    SkillCategory, getAllSkillCategories, deleteCategory, deleteSkill,
    toggleCategoryVisibility, toggleSkillVisibility, createCategory, updateCategory,
} from '../../lib/skillsStorage';

const SkillsManager: React.FC = () => {
    const [categories, setCategories] = useState<SkillCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<Set<number>>(new Set());
    const [newCatName, setNewCatName] = useState('');
    const [addingCat, setAddingCat] = useState(false);
    const [editingCatId, setEditingCatId] = useState<number | null>(null);
    const [editingCatName, setEditingCatName] = useState('');
    const navigate = useNavigate();

    const loadData = async () => {
        setLoading(true);
        const data = await getAllSkillCategories();
        setCategories(data);
        setExpanded(new Set());
        setLoading(false);
    };

    useEffect(() => { loadData(); }, []);

    const toggleExpand = (id: number) => {
        setExpanded(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const handleDeleteCategory = async (id: number) => {
        if (confirm('Delete this category and ALL its skills? This cannot be undone.')) {
            await deleteCategory(id);
            setCategories(prev => prev.filter(c => c.id !== id));
        }
    };

    const handleDeleteSkill = async (catId: number, skillId: number) => {
        if (confirm('Delete this skill?')) {
            await deleteSkill(skillId);
            setCategories(prev => prev.map(c =>
                c.id === catId ? { ...c, skills: c.skills.filter(s => s.id !== skillId) } : c
            ));
        }
    };

    const handleToggleCategory = async (cat: SkillCategory) => {
        const ok = await toggleCategoryVisibility(cat.id, !cat.isVisible);
        if (ok) setCategories(prev => prev.map(c => c.id === cat.id ? { ...c, isVisible: !c.isVisible } : c));
    };

    const handleToggleSkill = async (catId: number, skill: SkillCategory['skills'][0]) => {
        const ok = await toggleSkillVisibility(skill.id, !skill.isVisible);
        if (ok) setCategories(prev => prev.map(c =>
            c.id === catId ? { ...c, skills: c.skills.map(s => s.id === skill.id ? { ...s, isVisible: !s.isVisible } : s) } : c
        ));
    };

    const handleAddCategory = async () => {
        if (!newCatName.trim()) return;
        const cat = await createCategory(newCatName.trim(), categories.length);
        if (cat) {
            setCategories(prev => [...prev, cat]);
            setExpanded(prev => new Set(prev).add(cat.id));
        }
        setNewCatName('');
        setAddingCat(false);
    };

    const handleRenameCategory = async () => {
        if (editingCatId === null || !editingCatName.trim()) return;
        const ok = await updateCategory(editingCatId, { name: editingCatName.trim() });
        if (ok) {
            setCategories(prev => prev.map(c =>
                c.id === editingCatId ? { ...c, name: editingCatName.trim() } : c
            ));
        }
        setEditingCatId(null);
        setEditingCatName('');
    };

    const startEditingCategory = (cat: SkillCategory) => {
        setEditingCatId(cat.id);
        setEditingCatName(cat.name);
    };

    const totalSkills = categories.reduce((acc, c) => acc + c.skills.length, 0);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading skills...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Skills</h1>
                    <p className="text-gray-500 mt-2">{categories.length} categories, {totalSkills} skills</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setAddingCat(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all"
                    >
                        <Layers size={18} /> Add Category
                    </button>
                    <button
                        onClick={() => navigate('/admin/skills/new')}
                        className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                    >
                        <Plus size={20} /> Add Skill
                    </button>
                </div>
            </div>

            {addingCat && (
                <div className="mb-6 p-4 bg-white rounded-xl border border-gray-200 flex gap-3 items-center">
                    <input
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="Category name (e.g., Frontend)"
                        className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                    />
                    <button onClick={handleAddCategory} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-all">
                        Create
                    </button>
                    <button onClick={() => { setAddingCat(false); setNewCatName(''); }} className="px-4 py-2.5 text-gray-500 hover:text-gray-700">
                        Cancel
                    </button>
                </div>
            )}

            <div className="space-y-4">
                {categories.map((cat, ci) => (
                    <motion.div
                        key={cat.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: ci * 0.05 }}
                        className={`bg-white rounded-xl border transition-all ${!cat.isVisible ? 'opacity-60 border-gray-200' : 'border-gray-100'}`}
                    >
                        {/* Category header */}
                        <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 rounded-xl transition-colors" onClick={() => editingCatId !== cat.id && toggleExpand(cat.id)}>
                            <div className="flex items-center gap-3">
                                {expanded.has(cat.id) ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronRight size={18} className="text-gray-400" />}
                                {editingCatId === cat.id ? (
                                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                        <input
                                            type="text"
                                            value={editingCatName}
                                            onChange={(e) => setEditingCatName(e.target.value)}
                                            className="px-3 py-1.5 border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-sm font-semibold"
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleRenameCategory();
                                                if (e.key === 'Escape') { setEditingCatId(null); setEditingCatName(''); }
                                            }}
                                        />
                                        <button onClick={handleRenameCategory} className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 transition-all">
                                            Save
                                        </button>
                                        <button onClick={() => { setEditingCatId(null); setEditingCatName(''); }} className="px-3 py-1.5 text-gray-500 hover:text-gray-700 text-xs">
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">{cat.skills.length} skills</span>
                                    </>
                                )}
                            </div>
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => handleToggleCategory(cat)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600" title={cat.isVisible ? 'Hide category' : 'Show category'}>
                                    {cat.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                                </button>
                                <button onClick={() => startEditingCategory(cat)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500" title="Rename category">
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Skills list */}
                        {expanded.has(cat.id) && cat.skills.length > 0 && (
                            <div className="px-4 pb-4 space-y-2">
                                {cat.skills.map(skill => (
                                    <div
                                        key={skill.id}
                                        className={`flex items-center justify-between p-3 rounded-lg border transition-all ${!skill.isVisible ? 'opacity-50 border-gray-200 bg-gray-50' : 'border-gray-100 bg-gray-50/50'}`}
                                    >
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <span className="text-sm font-medium text-gray-800 truncate">{skill.name}</span>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-primary-400 rounded-full" style={{ width: `${skill.level}%` }} />
                                                </div>
                                                <span className="text-xs text-gray-400">{skill.level}%</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                                            <button onClick={() => handleToggleSkill(cat.id, skill)} className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-600" title={skill.isVisible ? 'Hide' : 'Show'}>
                                                {skill.isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                                            </button>
                                            <button onClick={() => navigate(`/admin/skills/${skill.id}/edit`)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => handleDeleteSkill(cat.id, skill.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {expanded.has(cat.id) && cat.skills.length === 0 && (
                            <div className="px-4 pb-4 text-center text-sm text-gray-400 py-4">
                                No skills in this category yet
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default SkillsManager;
