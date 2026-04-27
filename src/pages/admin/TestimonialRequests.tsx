import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Trash2, Star, Linkedin, Inbox } from 'lucide-react';
import { Testimonial } from '../../data/testimonials';
import { getTestimonials, deleteTestimonial, toggleTestimonialVisibility } from '../../lib/testimonialStorage';

const TestimonialRequests: React.FC = () => {
    const [requests, setRequests] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<number | null>(null);
    const navigate = useNavigate();

    const fetchRequests = async () => {
        setLoading(true);
        const data = await getTestimonials();
        // Pending requests are simply testimonials that are currently hidden (isVisible: false)
        setRequests(data.filter(t => t.isVisible === false));
        setLoading(false);
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleApprove = async (request: Testimonial) => {
        if (!confirm('Approve this testimonial and publish it to your portfolio?')) return;

        setProcessing(request.id);

        try {
            await toggleTestimonialVisibility(request.id, true);
            await fetchRequests();
        } catch (err) {
            console.error('Error approving testimonial:', err);
            alert('Failed to approve. Please try again.');
        }

        setProcessing(null);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Permanently delete this request? This cannot be undone.')) return;

        setProcessing(id);
        await deleteTestimonial(id);
        await fetchRequests();
        setProcessing(null);
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/testimonials')}
                        className="group flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeft size={20} className="text-gray-500 group-hover:text-gray-900 transition-colors" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Pending Requests</h1>
                        <p className="text-gray-500 mt-1">Review and approve new testimonials submitted by visitors</p>
                    </div>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="text-center py-20 text-gray-500">Loading requests...</div>
            ) : requests.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                    <Inbox size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 mb-2">No pending requests</p>
                    <p className="text-sm text-gray-400">
                        Visitor testimonial submissions will appear here for your review.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    <AnimatePresence>
                        {requests.map((request) => (
                            <motion.div
                                key={request.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                className={`bg-white rounded-2xl p-6 shadow-sm border border-amber-100 transition-all ${processing === request.id ? 'opacity-60' : ''
                                    }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                    {/* Avatar */}
                                    <div
                                        className="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-sm"
                                        style={{
                                            background: `linear-gradient(135deg, hsl(${request.name.charCodeAt(0) * 5 % 360}, 70%, 60%), hsl(${request.name.charCodeAt(0) * 5 % 360 + 40}, 70%, 50%))`,
                                        }}
                                    >
                                        {getInitials(request.name)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <h3 className="text-lg font-bold text-gray-900">{request.name}</h3>
                                            {request.relationship && (
                                                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                                                    {request.relationship}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-sm text-gray-500 mb-2">
                                            {request.role} at {request.company}
                                        </p>

                                        {/* Rating */}
                                        {request.rating && request.rating > 0 && (
                                            <div className="flex items-center gap-1 mb-2">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        size={14}
                                                        className={i < request.rating! ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        <p className="text-gray-600 text-sm italic mb-3">"{request.content}"</p>

                                        {/* Meta */}
                                        <div className="flex items-center gap-4 text-xs text-gray-400 flex-wrap">
                                            {request.linkedIn && (
                                                <a
                                                    href={request.linkedIn}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 text-blue-500 hover:text-blue-600"
                                                >
                                                    <Linkedin size={12} /> LinkedIn
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                        <button
                                            onClick={() => handleApprove(request)}
                                            disabled={processing === request.id}
                                            className="flex items-center gap-1.5 px-4 py-2.5 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-all disabled:opacity-50"
                                            title="Approve & publish"
                                        >
                                            <Check size={16} />
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => handleDelete(request.id)}
                                            disabled={processing === request.id}
                                            className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                                            title="Delete permanently"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default TestimonialRequests;
