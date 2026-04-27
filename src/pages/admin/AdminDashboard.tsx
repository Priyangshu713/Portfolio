import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Eye, EyeOff, Plus, ArrowUp, ArrowDown } from 'lucide-react';
import { Blog } from '../../types';
import { getBlogs, deleteBlog, toggleBlogVisibility, updateBlogOrder } from '../../lib/storage';

const AdminDashboard: React.FC = () => {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState<number | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetch = async () => {
            const data = await getBlogs(true); // Force refresh for admin
            setBlogs(data);
            setLoading(false);
        };
        fetch();
    }, []);

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this blog? This cannot be undone.')) {
            await deleteBlog(id);
            setBlogs(await getBlogs(true)); // Force refresh after delete
        }
    };

    const handleToggleVisibility = async (blog: Blog) => {
        setToggling(blog.id);
        const newVisibility = blog.isVisible === false ? true : false;
        const success = await toggleBlogVisibility(blog.id, newVisibility);
        if (success) {
            setBlogs(blogs.map(b =>
                b.id === blog.id ? { ...b, isVisible: newVisibility } : b
            ));
        }
        setToggling(null);
    };

    const handleMove = async (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === blogs.length - 1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        const newBlogs = [...blogs];
        
        // Swap in array
        const temp = newBlogs[index];
        newBlogs[index] = newBlogs[newIndex];
        newBlogs[newIndex] = temp;
        
        // Rebuild displayOrder based on strict array index to prevent fragmentation
        const updatedBlogs = newBlogs.map((b, i) => ({ ...b, displayOrder: i }));
        setBlogs(updatedBlogs);

        // Persist the exact sequence for all to ensure stability
        Promise.all(updatedBlogs.map((b, i) => updateBlogOrder(b.id, i)));
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading blogs...</div>;

    return (
        <div>

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Articles</h1>
                    <p className="text-gray-500 mt-2">Manage your blog content</p>
                </div>
                <Link
                    to="/admin/new"
                    className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                >
                    <Plus size={20} />
                    New Article
                </Link>
            </div>

            <div className="grid gap-6">
                {blogs.map((blog, idx) => (
                    <motion.div
                        key={blog.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-white rounded-2xl p-6 shadow-sm border transition-all ${blog.isVisible === false
                            ? 'border-orange-200 bg-orange-50/50 opacity-70'
                            : 'border-gray-100'
                            }`}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                            {/* Cover Image */}
                            <div className={`w-full sm:w-32 h-32 sm:h-24 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 ${blog.isVisible === false ? 'grayscale' : ''
                                }`}>
                                <img
                                    src={blog.coverImage}
                                    alt={blog.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${blog.featured
                                        ? 'bg-purple-100 text-purple-700'
                                        : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {blog.category}
                                    </span>
                                    {blog.featured && (
                                        <span className="text-xs font-semibold text-purple-600 flex items-center gap-1">
                                            ✨ Featured
                                        </span>
                                    )}
                                    {blog.isVisible === false && (
                                        <span className="text-xs font-semibold text-orange-600 flex items-center gap-1 bg-orange-100 px-2 py-0.5 rounded-full">
                                            🔒 Hidden
                                        </span>
                                    )}
                                </div>
                                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 line-clamp-2">{blog.title}</h3>
                                <p className="text-gray-500 text-sm line-clamp-1">{blog.excerpt}</p>

                                <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                                    <span>{new Date(blog.publishedAt).toLocaleDateString()}</span>
                                    <span>•</span>
                                    <span>{blog.readTime} min read</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 flex-shrink-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                
                                {/* Reordering Controls */}
                                <div className="flex flex-col gap-1 mr-2 bg-gray-50 rounded-lg p-1">
                                    <button
                                        onClick={() => handleMove(idx, 'up')}
                                        disabled={idx === 0}
                                        className={`p-1.5 rounded-md transition-colors ${idx === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'}`}
                                        title="Move Up"
                                    >
                                        <ArrowUp size={16} strokeWidth={2.5} />
                                    </button>
                                    <button
                                        onClick={() => handleMove(idx, 'down')}
                                        disabled={idx === blogs.length - 1}
                                        className={`p-1.5 rounded-md transition-colors ${idx === blogs.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'}`}
                                        title="Move Down"
                                    >
                                        <ArrowDown size={16} strokeWidth={2.5} />
                                    </button>
                                </div>

                                <button
                                    onClick={() => handleToggleVisibility(blog)}
                                    disabled={toggling === blog.id}
                                    className={`p-3 rounded-lg transition-all ${blog.isVisible === false
                                        ? 'text-orange-500 bg-orange-50 hover:bg-orange-100'
                                        : 'text-green-500 bg-green-50 hover:bg-green-100'
                                        } ${toggling === blog.id ? 'opacity-50 cursor-wait' : ''}`}
                                    title={blog.isVisible === false ? 'Show on Portfolio' : 'Hide from Portfolio'}
                                >
                                    {blog.isVisible === false ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                                <button
                                    onClick={() => navigate(`/admin/edit/${blog.id}`)}
                                    className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="Edit Article"
                                >
                                    <Edit2 size={20} />
                                </button>
                                <button
                                    onClick={() => handleDelete(blog.id)}
                                    className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    title="Delete Article"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {blogs.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                        <p className="text-gray-500 mb-4">No articles found</p>
                        <Link
                            to="/admin/new"
                            className="text-primary-600 font-medium hover:underline"
                        >
                            Create your first article
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
