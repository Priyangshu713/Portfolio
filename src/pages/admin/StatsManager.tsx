import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Eye, EyeOff, Plus, Save, BarChart3 } from 'lucide-react';
import { AboutStat, getAllAboutStats, createAboutStat, updateAboutStat, deleteAboutStat, toggleStatVisibility } from '../../lib/statsStorage';

const StatsManager: React.FC = () => {
    const [stats, setStats] = useState<AboutStat[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [editValue, setEditValue] = useState('');

    // New stat form
    const [showAddForm, setShowAddForm] = useState(false);
    const [newLabel, setNewLabel] = useState('');
    const [newValue, setNewValue] = useState('');

    const loadData = async () => {
        setLoading(true);
        const data = await getAllAboutStats();
        setStats(data);
        setLoading(false);
    };

    useEffect(() => { loadData(); }, []);

    const handleAdd = async () => {
        if (!newLabel.trim() || !newValue.trim()) return;
        const stat = await createAboutStat(newLabel.trim(), newValue.trim(), stats.length);
        if (stat) setStats(prev => [...prev, stat]);
        setNewLabel('');
        setNewValue('');
        setShowAddForm(false);
    };

    const handleDelete = async (id: number) => {
        if (confirm('Delete this stat?')) {
            await deleteAboutStat(id);
            setStats(prev => prev.filter(s => s.id !== id));
        }
    };

    const handleToggle = async (stat: AboutStat) => {
        const ok = await toggleStatVisibility(stat.id, !stat.isVisible);
        if (ok) setStats(prev => prev.map(s => s.id === stat.id ? { ...s, isVisible: !s.isVisible } : s));
    };

    const startEdit = (stat: AboutStat) => {
        setEditingId(stat.id);
        setEditLabel(stat.label);
        setEditValue(stat.value);
    };

    const saveEdit = async () => {
        if (editingId === null) return;
        const ok = await updateAboutStat(editingId, { label: editLabel, value: editValue });
        if (ok) setStats(prev => prev.map(s => s.id === editingId ? { ...s, label: editLabel, value: editValue } : s));
        setEditingId(null);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading stats...</div>;

    return (
        <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">About Stats</h1>
                    <p className="text-gray-500 mt-2">Manage the statistics shown on your About page</p>
                </div>
                <button onClick={() => setShowAddForm(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all">
                    <Plus size={20} /> Add Stat
                </button>
            </div>

            {showAddForm && (
                <div className="mb-6 bg-white rounded-xl border border-gray-200 p-4">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <input type="text" value={newValue} onChange={(e) => setNewValue(e.target.value)}
                            placeholder="Value (e.g., 3+)" className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" autoFocus />
                        <input type="text" value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
                            placeholder="Label (e.g., Years Coding)" className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                            onKeyDown={(e) => e.key === 'Enter' && handleAdd()} />
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleAdd} className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all">Create</button>
                        <button onClick={() => { setShowAddForm(false); setNewLabel(''); setNewValue(''); }} className="px-4 py-2 text-gray-500 hover:text-gray-700 text-sm">Cancel</button>
                    </div>
                </div>
            )}

            <div className="space-y-3">
                {stats.map((stat, idx) => (
                    <motion.div
                        key={stat.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={`bg-white rounded-xl border p-4 transition-all ${!stat.isVisible ? 'opacity-60 border-gray-200' : 'border-gray-100'}`}
                    >
                        {editingId === stat.id ? (
                            <div className="flex items-center gap-3">
                                <input type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)}
                                    className="w-24 px-3 py-2 border border-gray-200 rounded-lg text-center font-bold text-primary-600 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                                <input type="text" value={editLabel} onChange={(e) => setEditLabel(e.target.value)}
                                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                    onKeyDown={(e) => e.key === 'Enter' && saveEdit()} />
                                <button onClick={saveEdit} className="p-2 rounded-lg bg-primary-100 text-primary-600 hover:bg-primary-200"><Save size={16} /></button>
                                <button onClick={() => setEditingId(null)} className="p-2 text-gray-400 hover:text-gray-600 text-sm">Cancel</button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
                                        <BarChart3 size={20} className="text-primary-500" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-primary-600 text-lg">{stat.value}</p>
                                        <p className="text-gray-600 text-sm">{stat.label}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleToggle(stat)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                                        {stat.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                                    </button>
                                    <button onClick={() => startEdit(stat)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 text-sm font-medium">
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(stat.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                ))}

                {stats.length === 0 && (
                    <div className="text-center py-16 text-gray-400">
                        <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No stats yet. Click "Add Stat" to create one.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatsManager;
