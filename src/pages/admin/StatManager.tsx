import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, ArrowUp, ArrowDown, BarChart, Activity, Fingerprint, Code, Server, Smartphone, Users, Zap, Globe, Target, Database, BarChart3, BookOpen, Wand2 } from 'lucide-react';
import { HeroStat, getStats, createStat, updateStat, deleteStat, updateStatOrder } from '../../lib/statStorage';

const AVAILABLE_ICONS = [
    { name: 'BarChart', icon: BarChart },
    { name: 'BarChart3', icon: BarChart3 },
    { name: 'Target', icon: Target },
    { name: 'Globe', icon: Globe },
    { name: 'Zap', icon: Zap },
    { name: 'Activity', icon: Activity },
    { name: 'Fingerprint', icon: Fingerprint },
    { name: 'Code', icon: Code },
    { name: 'Users', icon: Users },
    { name: 'Server', icon: Server },
    { name: 'Smartphone', icon: Smartphone },
    { name: 'Database', icon: Database },
    { name: 'BookOpen', icon: BookOpen },
    { name: 'Wand2', icon: Wand2 }
];

const StatManager: React.FC = () => {
    const [stats, setStats] = useState<HeroStat[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingStat, setEditingStat] = useState<HeroStat | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    // Form State
    const [formData, setFormData] = useState<Omit<HeroStat, 'id' | 'order_index'>>({
        label: '',
        value: '',
        suffix: '',
        icon: 'BarChart',
        is_live_counter: false
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setLoading(true);
        const data = await getStats();
        // Fallback random order index if they are 0
        setStats(data.sort((a, b) => a.order_index - b.order_index));
        setLoading(false);
    };

    const handleInitialFormState = (stat?: HeroStat) => {
        if (stat) {
            setFormData({
                label: stat.label,
                value: stat.value,
                suffix: stat.suffix || '',
                icon: stat.icon || 'BarChart',
                is_live_counter: stat.is_live_counter || false
            });
            setEditingStat(stat);
            setIsCreating(false);
        } else {
            setFormData({
                label: '',
                value: '',
                suffix: '',
                icon: 'BarChart',
                is_live_counter: false
            });
            setEditingStat(null);
            setIsCreating(true);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isCreating) {
            const newOrderIndex = stats.length > 0 ? Math.max(...stats.map(s => s.order_index)) + 1 : 0;
            const newStat = await createStat({ ...formData, order_index: newOrderIndex });
            if (newStat) setStats([...stats, newStat]);
        } else if (editingStat) {
            const updated = await updateStat(editingStat.id, formData);
            if (updated) {
                setStats(stats.map(s => s.id === updated.id ? updated : s));
            }
        }

        setIsCreating(false);
        setEditingStat(null);
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this stat?')) {
            const success = await deleteStat(id);
            if (success) {
                setStats(stats.filter(s => s.id !== id));
            }
        }
    };

    const handleMove = async (index: number, direction: 'up' | 'down') => {
        const newArray = [...stats];
        if (direction === 'up' && index > 0) {
            [newArray[index - 1], newArray[index]] = [newArray[index], newArray[index - 1]];
        } else if (direction === 'down' && index < newArray.length - 1) {
            [newArray[index + 1], newArray[index]] = [newArray[index], newArray[index + 1]];
        } else {
            return;
        }

        // Re-assign order_index based on new array order
        const updatedArray = newArray.map((stat, i) => ({ ...stat, order_index: i }));
        setStats(updatedArray);

        // Sync to DB
        await updateStatOrder(updatedArray.map(s => ({ id: s.id, order_index: s.order_index })));
    };

    const handleGenerateDefaults = async () => {
        if (confirm("This will clear any existing stats and create 4 high-quality default stats. Are you sure?")) {
            setLoading(true);

            // Delete all existing stats from DB
            for (const stat of stats) {
                await deleteStat(stat.id);
            }

            // Create New Default Stats
            const defaults = [
                { label: "Live Page Views", value: "1250", suffix: "+", icon: "Activity", is_live_counter: true, order_index: 0 },
                { label: "Data Points Processed", value: "500", suffix: "K+", icon: "Database", is_live_counter: false, order_index: 1 },
                { label: "Projects Completed", value: "15", suffix: "+", icon: "BarChart3", is_live_counter: false, order_index: 2 },
                { label: "ML Accuracy", value: "97", suffix: "%", icon: "Target", is_live_counter: false, order_index: 3 },
            ];

            const newStats: HeroStat[] = [];
            for (const d of defaults) {
                const res = await createStat(d as any);
                if (res) newStats.push(res);
            }

            setStats(newStats);
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Hero Stats & Live Counter</h1>
                    <p className="text-gray-500 mt-2">Manage the 4 dynamic statistics shown on your homepage.</p>
                </div>
                {!isCreating && !editingStat && (
                    <div className="flex gap-3">
                        <button
                            onClick={handleGenerateDefaults}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-100 text-indigo-700 rounded-xl font-medium hover:bg-indigo-200 transition-all shrink-0"
                            disabled={loading}
                        >
                            <Wand2 size={20} />
                            Auto-Generate 4 Defaults
                        </button>
                        <button
                            onClick={() => handleInitialFormState()}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all shrink-0"
                            disabled={loading}
                        >
                            <Plus size={20} />
                            Add Stat
                        </button>
                    </div>
                )}
            </div>

            <AnimatePresence mode="wait">
                {(isCreating || editingStat) ? (
                    <motion.div
                        key="form"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 overflow-hidden"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">{isCreating ? 'Create New Stat' : 'Edit Stat'}</h2>
                            <button onClick={() => { setIsCreating(false); setEditingStat(null); }} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Label (e.g. "Projects")</label>
                                    <input
                                        type="text"
                                        value={formData.label}
                                        onChange={e => setFormData({ ...formData, label: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Value (e.g. "97")</label>
                                        <input
                                            type="text"
                                            value={formData.value}
                                            onChange={e => setFormData({ ...formData, value: e.target.value })}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Suffix (e.g. "%" or "+")</label>
                                        <input
                                            type="text"
                                            value={formData.suffix}
                                            onChange={e => setFormData({ ...formData, suffix: e.target.value })}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-3">Select Icon</label>
                                    <div className="flex flex-wrap gap-3">
                                        {AVAILABLE_ICONS.map(({ name, icon: Icon }) => (
                                            <button
                                                key={name}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, icon: name })}
                                                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.icon === name
                                                        ? 'bg-primary-50 border-primary-500 text-primary-600 ring-2 ring-primary-100'
                                                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <Icon size={24} />
                                                <span className="text-xs font-medium">{name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="md:col-span-2 p-4 bg-violet-50 rounded-xl border border-violet-100 flex items-start gap-4">
                                    <input
                                        type="checkbox"
                                        id="is_live_counter"
                                        checked={formData.is_live_counter}
                                        onChange={e => setFormData({ ...formData, is_live_counter: e.target.checked })}
                                        className="mt-1 w-5 h-5 text-violet-600 rounded focus:ring-violet-500"
                                    />
                                    <div>
                                        <label htmlFor="is_live_counter" className="font-bold text-violet-900 block mb-1">Make this a Live Page Counter?</label>
                                        <p className="text-sm text-violet-700">If checked, this stat will automatically increment by 1 every time someone visits your site. It will also "fake" rapid active traffic ticks visually to look like a busy live counter!</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button type="button" onClick={() => { setIsCreating(false); setEditingStat(null); }} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium flex items-center gap-2">
                                    <Save size={18} /> Save Stat
                                </button>
                            </div>
                        </form>
                    </motion.div>
                ) : (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                    >
                        {loading ? (
                            <div className="p-8 text-center text-gray-500">Loading stats...</div>
                        ) : stats.length === 0 ? (
                            <div className="p-12 text-center text-gray-400 flex flex-col items-center">
                                <BarChart size={48} className="mb-4 text-gray-300" />
                                <h3 className="text-xl font-medium text-gray-600 mb-2">No stats added yet</h3>
                                <p className="mb-6 max-w-md">Add up to 4 stats to display on your Hero section. These help quantify your experience instantly!</p>
                            </div>
                        ) : (
                            <div>
                                <div className="bg-gray-50 p-4 border-b border-gray-200 grid grid-cols-12 gap-4 text-sm font-semibold text-gray-600">
                                    <div className="col-span-1 text-center">Order</div>
                                    <div className="col-span-1 text-center">Icon</div>
                                    <div className="col-span-3">Label</div>
                                    <div className="col-span-3">Value</div>
                                    <div className="col-span-2 text-center">Live?</div>
                                    <div className="col-span-2 text-right pr-4">Actions</div>
                                </div>
                                <ul className="divide-y divide-gray-100">
                                    {stats.map((stat, index) => {
                                        const IconComponent = AVAILABLE_ICONS.find(i => i.name === stat.icon)?.icon || BarChart;

                                        return (
                                            <li key={stat.id} className="p-4 grid grid-cols-12 gap-4 items-center hover:bg-gray-50 transition-colors">
                                                <div className="col-span-1 flex flex-col items-center gap-1">
                                                    <button onClick={() => handleMove(index, 'up')} disabled={index === 0} className="text-gray-400 hover:text-primary-600 disabled:opacity-30 disabled:hover:text-gray-400"><ArrowUp size={16} /></button>
                                                    <span className="text-xs font-bold text-gray-500">{index + 1}</span>
                                                    <button onClick={() => handleMove(index, 'down')} disabled={index === stats.length - 1} className="text-gray-400 hover:text-primary-600 disabled:opacity-30 disabled:hover:text-gray-400"><ArrowDown size={16} /></button>
                                                </div>
                                                <div className="col-span-1 flex justify-center">
                                                    <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
                                                        <IconComponent size={20} />
                                                    </div>
                                                </div>
                                                <div className="col-span-3 font-medium text-gray-900">{stat.label}</div>
                                                <div className="col-span-3 font-bold text-gray-900">{stat.value}<span className="text-primary-600">{stat.suffix}</span></div>
                                                <div className="col-span-2 flex justify-center">
                                                    {stat.is_live_counter ? (
                                                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center gap-1">
                                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> Live
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </div>
                                                <div className="col-span-2 flex justify-end gap-2 text-gray-400">
                                                    <button onClick={() => handleInitialFormState(stat)} className="p-2 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 size={18} /></button>
                                                    <button onClick={() => handleDelete(stat.id)} className="p-2 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
                                                </div>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StatManager;
