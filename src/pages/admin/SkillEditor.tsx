import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { SkillCategory, getAllSkillCategories, createSkill, updateSkill } from '../../lib/skillsStorage';
import { supabase } from '../../lib/supabaseClient';

const SkillEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const isNew = !id || id === 'new';
    const navigate = useNavigate();

    const [categories, setCategories] = useState<SkillCategory[]>([]);
    const [name, setName] = useState('');
    const [icon, setIcon] = useState('code');
    const [level, setLevel] = useState(50);
    const [categoryId, setCategoryId] = useState<number>(0);
    const [sortOrder, setSortOrder] = useState(0);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const cats = await getAllSkillCategories();
            setCategories(cats);
            if (cats.length > 0 && categoryId === 0) setCategoryId(cats[0].id);

            if (!isNew) {
                const { data, error } = await supabase.from('skills').select('*').eq('id', Number(id)).single();
                if (!error && data) {
                    setName(data.name as string);
                    setIcon((data.icon as string) || 'code');
                    setLevel((data.level as number) || 50);
                    setCategoryId(data.category_id as number);
                    setSortOrder((data.sort_order as number) || 0);
                }
            }
            setLoading(false);
        };
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleSave = async () => {
        if (!name.trim() || !categoryId) return;
        setSaving(true);
        try {
            if (isNew) {
                const created = await createSkill({
                    categoryId, name: name.trim(), icon, level, sortOrder, isVisible: true,
                });
                if (created) navigate('/admin/skills');
                else alert('Failed to create skill');
            } else {
                const ok = await updateSkill(Number(id), {
                    categoryId, name: name.trim(), icon, level, sortOrder,
                });
                if (ok) navigate('/admin/skills');
                else alert('Failed to update skill');
            }
        } catch (err) {
            alert('Error: ' + String(err));
        }
        setSaving(false);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    return (
        <div className="max-w-2xl mx-auto">
            <button onClick={() => navigate('/admin/skills')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors">
                <ArrowLeft size={18} /> Back to Skills
            </button>

            <h1 className="text-3xl font-bold text-gray-900 mb-8">{isNew ? 'Add Skill' : 'Edit Skill'}</h1>

            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Skill Name *</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Python (Pandas, NumPy)" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                    <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none">
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Icon Key</label>
                        <input type="text" value={icon} onChange={(e) => setIcon(e.target.value)}
                            placeholder="e.g., python, sql, react" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Sort Order</label>
                        <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Proficiency Level: {level}%</label>
                    <input type="range" min={0} max={100} value={level} onChange={(e) => setLevel(Number(e.target.value))}
                        className="w-full accent-primary-500" />
                    <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden mt-2">
                        <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${level}%` }} />
                    </div>
                </div>

                <button onClick={handleSave} disabled={saving || !name.trim()}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
                    <Save size={18} /> {saving ? 'Saving...' : isNew ? 'Create Skill' : 'Update Skill'}
                </button>
            </div>
        </div>
    );
};

export default SkillEditor;
