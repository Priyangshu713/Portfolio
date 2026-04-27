import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Eye, EyeOff, Plus, Star, MessageSquare, Linkedin, Inbox } from 'lucide-react';
import { Testimonial } from '../../data/testimonials';
import { getTestimonials, deleteTestimonial, toggleTestimonialVisibility } from '../../lib/testimonialStorage';

const TestimonialManager: React.FC = () => {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState<number | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetch = async () => {
            const data = await getTestimonials();
            setTestimonials(data);
            setLoading(false);
        };
        fetch();
    }, []);

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this testimonial? This cannot be undone.')) {
            await deleteTestimonial(id);
            setTestimonials(await getTestimonials());
        }
    };

    const handleToggleVisibility = async (testimonial: Testimonial) => {
        setToggling(testimonial.id);
        const newVisibility = testimonial.isVisible === false ? true : false;
        const success = await toggleTestimonialVisibility(testimonial.id, newVisibility);
        if (success) {
            setTestimonials(testimonials.map(t =>
                t.id === testimonial.id ? { ...t, isVisible: newVisibility } : t
            ));
        }
        setToggling(null);
    };

    // Generate initials from name
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const pendingCount = testimonials.filter(t => t.isVisible === false).length;

    if (loading) return <div className="p-8 text-center text-gray-500">Loading testimonials...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Testimonials</h1>
                    <p className="text-gray-500 mt-2">Manage your testimonials (stored securely on Supabase)</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        to="/admin/testimonials/requests"
                        className="relative flex items-center gap-2 px-5 py-3 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl font-medium hover:bg-amber-100 transition-all"
                    >
                        <Inbox size={18} />
                        Requests
                        {pendingCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow ring-2 ring-white">
                                {pendingCount}
                            </span>
                        )}
                    </Link>
                    <Link
                        to="/admin/testimonials/new"
                        className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                    >
                        <Plus size={20} />
                        Add Testimonial
                    </Link>
                </div>
            </div>

            <div className="grid gap-6">
                {testimonials.map((testimonial) => (
                    <motion.div
                        key={testimonial.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-white rounded-2xl p-6 shadow-sm border transition-all ${testimonial.isVisible === false
                            ? 'border-orange-200 bg-orange-50/50 opacity-70'
                            : 'border-gray-100'
                            }`}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                            {/* Avatar */}
                            <div className={`w-16 h-16 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-lg ${testimonial.isVisible === false ? 'grayscale' : ''}`}
                                style={{ background: `linear-gradient(135deg, hsl(${testimonial.name.charCodeAt(0) * 5 % 360}, 70%, 60%), hsl(${testimonial.name.charCodeAt(0) * 5 % 360 + 40}, 70%, 50%))` }}
                            >
                                {testimonial.image ? (
                                    <img src={testimonial.image} alt={testimonial.name} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    getInitials(testimonial.name)
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1 flex-wrap">
                                    <h3 className="text-lg font-bold text-gray-900">{testimonial.name}</h3>
                                    {testimonial.featured && (
                                        <span className="text-xs font-semibold text-purple-600 flex items-center gap-1">
                                            ✨ Featured
                                        </span>
                                    )}
                                    {testimonial.isVisible === false && (
                                        <span className="text-xs font-semibold text-orange-600 flex items-center gap-1 bg-orange-100 px-2 py-0.5 rounded-full">
                                            🔒 Hidden
                                        </span>
                                    )}
                                </div>

                                <p className="text-sm text-gray-500 mb-2">
                                    {testimonial.role} at {testimonial.company}
                                    {testimonial.relationship && (
                                        <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                                            {testimonial.relationship}
                                        </span>
                                    )}
                                </p>

                                {/* Rating */}
                                {testimonial.rating && (
                                    <div className="flex items-center gap-1 mb-2">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                size={14}
                                                className={i < testimonial.rating! ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}
                                            />
                                        ))}
                                    </div>
                                )}

                                <p className="text-gray-600 text-sm line-clamp-2 italic">"{testimonial.content}"</p>

                                <div className="flex items-center gap-3 mt-3 text-sm text-gray-400">
                                    {testimonial.linkedIn && (
                                        <a href={testimonial.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-500 hover:text-blue-600">
                                            <Linkedin size={14} />
                                            LinkedIn
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 flex-shrink-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                <button
                                    onClick={() => handleToggleVisibility(testimonial)}
                                    disabled={toggling === testimonial.id}
                                    className={`p-3 rounded-lg transition-all ${testimonial.isVisible === false
                                        ? 'text-orange-500 bg-orange-50 hover:bg-orange-100'
                                        : 'text-green-500 bg-green-50 hover:bg-green-100'
                                        } ${toggling === testimonial.id ? 'opacity-50 cursor-wait' : ''}`}
                                    title={testimonial.isVisible === false ? 'Show on Portfolio' : 'Hide from Portfolio'}
                                >
                                    {testimonial.isVisible === false ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                                <button
                                    onClick={() => navigate(`/admin/testimonials/edit/${testimonial.id}`)}
                                    className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="Edit Testimonial"
                                >
                                    <Edit2 size={20} />
                                </button>
                                <button
                                    onClick={() => handleDelete(testimonial.id)}
                                    className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    title="Delete Testimonial"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {testimonials.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                        <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 mb-4">No testimonials yet</p>
                        <Link
                            to="/admin/testimonials/new"
                            className="text-primary-600 font-medium hover:underline"
                        >
                            Add your first testimonial
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TestimonialManager;
