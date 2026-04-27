import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Eye, EyeOff, Plus, BookOpen, Award, GraduationCap } from 'lucide-react';
import { StoryItem, getAllStoryItems, deleteStoryItem, toggleStoryItemVisibility } from '../../lib/storyStorage';

type TabType = 'journey' | 'course' | 'achievement';

const TAB_CONFIG: { type: TabType; label: string; icon: React.ReactNode }[] = [
    { type: 'journey', label: 'Journey', icon: <BookOpen size={18} /> },
    { type: 'course', label: 'Courses', icon: <Award size={18} /> },
    { type: 'achievement', label: 'Achievements', icon: <GraduationCap size={18} /> },
];

const ICON_MAP: Record<string, React.ReactNode> = {
    book: <BookOpen size={18} className="text-primary-500" />,
    award: <Award size={18} className="text-primary-500" />,
    graduation: <GraduationCap size={18} className="text-primary-500" />,
};

const StoryManager: React.FC = () => {
    const [items, setItems] = useState<StoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabType>('journey');
    const [toggling, setToggling] = useState<number | null>(null);
    const navigate = useNavigate();

    const loadItems = async () => {
        setLoading(true);
        const data = await getAllStoryItems();
        setItems(data);
        setLoading(false);
    };

    useEffect(() => { loadItems(); }, []);

    const filtered = items.filter(i => i.type === activeTab);

    const handleDelete = async (id: number) => {
        if (confirm('Delete this item? This cannot be undone.')) {
            await deleteStoryItem(id);
            setItems(items.filter(i => i.id !== id));
        }
    };

    const handleToggle = async (item: StoryItem) => {
        setToggling(item.id);
        const newVis = !item.isVisible;
        try {
            console.log(`Toggling item ${item.id} visibility to ${newVis}`);
            const ok = await toggleStoryItemVisibility(item.id, newVis);
            console.log(`Toggle result: ${ok}`);
            if (ok) {
                setItems(prev => prev.map(i => i.id === item.id ? { ...i, isVisible: newVis } : i));
            } else {
                alert('Failed to update visibility. Check browser console for details.');
            }
        } catch (err) {
            console.error('Toggle error:', err);
            alert('Error toggling visibility: ' + String(err));
        }
        setToggling(null);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading story items...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Story</h1>
                    <p className="text-gray-500 mt-2">Manage your journey, courses, and achievements</p>
                </div>
                <Link
                    to={`/admin/story/new?type=${activeTab}`}
                    className="flex items-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                >
                    <Plus size={20} /> Add {activeTab === 'journey' ? 'Journey' : activeTab === 'course' ? 'Course' : 'Achievement'}
                </Link>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                {TAB_CONFIG.map(tab => (
                    <button
                        key={tab.type}
                        onClick={() => setActiveTab(tab.type)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.type
                                ? 'bg-primary-50 text-primary-600 shadow-sm'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                    >
                        {tab.icon} {tab.label}
                        <span className={`ml-1 text-xs px-2 py-0.5 rounded-full ${activeTab === tab.type ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400'
                            }`}>
                            {items.filter(i => i.type === tab.type).length}
                        </span>
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                    <p className="text-lg mb-2">No {activeTab} items yet</p>
                    <p className="text-sm">Click "Add" to create your first one.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((item, i) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`bg-white rounded-xl border p-5 flex items-center justify-between gap-4 transition-all hover:shadow-md ${!item.isVisible ? 'opacity-60 border-gray-200' : 'border-gray-100'
                                }`}
                        >
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0">
                                    {ICON_MAP[item.icon] || ICON_MAP.book}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-gray-900 truncate">{item.title}</h3>
                                    <p className="text-sm text-gray-500 truncate">{item.subtitle} • {item.year}</p>
                                </div>
                            </div>

                            {item.certificate && item.certificate !== 'pending' && (
                                <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-md flex-shrink-0">
                                    Has Certificate
                                </span>
                            )}
                            {item.certificate === 'pending' && (
                                <span className="text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-md flex-shrink-0">
                                    Pending
                                </span>
                            )}

                            <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                    onClick={() => handleToggle(item)}
                                    disabled={toggling === item.id}
                                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
                                    title={item.isVisible ? 'Hide' : 'Show'}
                                >
                                    {item.isVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                                </button>
                                <button
                                    onClick={() => navigate(`/admin/story/${item.id}/edit`)}
                                    className="p-2 rounded-lg hover:bg-blue-50 transition-colors text-gray-400 hover:text-blue-500"
                                >
                                    <Edit2 size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="p-2 rounded-lg hover:bg-red-50 transition-colors text-gray-400 hover:text-red-500"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StoryManager;
