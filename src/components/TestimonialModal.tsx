import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Briefcase, Building2, MessageSquare, Star, Linkedin, Mail, Award, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { createTestimonial } from '../lib/testimonialStorage';

const RELATIONSHIP_OPTIONS = ['Professor', 'Manager', 'Colleague', 'Client', 'Mentor', 'Collaborator', 'Other'];

interface TestimonialModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const TestimonialModal: React.FC<TestimonialModalProps> = ({ isOpen, onClose }) => {
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [company, setCompany] = useState('');
    const [content, setContent] = useState('');
    const [rating, setRating] = useState(5);
    const [linkedin, setLinkedin] = useState('');
    const [email, setEmail] = useState('');
    const [relationship, setRelationship] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!name.trim() || !role.trim() || !company.trim() || !content.trim()) {
            setError('Please fill in all required fields (Name, Role, Company, and Content).');
            return;
        }

        if (content.trim().length < 20) {
            setError('Please write at least 20 characters for your testimonial.');
            return;
        }

        setError('');
        setSubmitting(true);

        try {
            await createTestimonial({
                name: name.trim(),
                role: role.trim(),
                company: company.trim(),
                content: content.trim(),
                rating,
                linkedIn: linkedin.trim() || undefined,
                relationship: relationship || undefined,
                isVisible: false, // Hidden by default for admin approval
            });
            setSubmitted(true);
        } catch (err) {
            console.error(err);
            setError('Something went wrong. Please try again or email priyangshu713@gmail.com directly.');
        }
    };

    const handleClose = () => {
        onClose();
        // Reset form after animation completes
        window.setTimeout(() => {
            setName('');
            setRole('');
            setCompany('');
            setContent('');
            setRating(5);
            setLinkedin('');
            setEmail('');
            setRelationship('');
            setSubmitted(false);
            setError('');
        }, 300);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                >
                    {/* Backdrop — no separate opacity animation to avoid double-compositing blur */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-md"
                        onClick={handleClose}
                    />

                    {/* Modal — Glassmorphism */}
                    <motion.div
                        className="relative rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden backdrop-blur-2xl will-change-transform"
                        style={{
                            backgroundColor: 'var(--modal-glass-bg)',
                            border: '1px solid var(--modal-glass-border)',
                        }}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                        {/* Top gradient accent line */}
                        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary-500 via-purple-500 to-primary-400 rounded-t-2xl z-20" />
                        {submitted ? (
                            /* Success State */
                            <div className="p-8 text-center">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
                                >
                                    <CheckCircle className="mx-auto text-green-500 mb-4" size={64} />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Thank You! 🎉</h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Your testimonial has been submitted for review. I'll review it soon and add it to my portfolio!
                                </p>
                                <button
                                    onClick={handleClose}
                                    className="px-6 py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        ) : (
                            /* Form */
                            <>
                                {/* Header */}
                                <div className="sticky top-0 backdrop-blur-xl border-b border-gray-200/30 dark:border-white/[0.06] px-6 py-4 flex items-center justify-between rounded-t-2xl z-10" style={{ backgroundColor: 'var(--modal-header-bg)' }}>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Share a Testimonial</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Your words mean a lot!</p>
                                    </div>
                                    <button
                                        onClick={handleClose}
                                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/[0.08] rounded-lg transition-all"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="p-6 space-y-4">
                                    {/* Error Message */}
                                    {error && (
                                        <motion.div
                                            className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-sm text-red-600 dark:text-red-400"
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                        >
                                            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                                            {error}
                                        </motion.div>
                                    )}

                                    {/* Name & Email Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                <User size={14} /> Name <span className="text-red-400">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Your full name"
                                                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                <Mail size={14} /> Email
                                            </label>
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="your@email.com (optional)"
                                                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                            />
                                        </div>
                                    </div>

                                    {/* Role & Company Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                <Briefcase size={14} /> Role <span className="text-red-400">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={role}
                                                onChange={(e) => setRole(e.target.value)}
                                                placeholder="Your job title"
                                                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                <Building2 size={14} /> Company <span className="text-red-400">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={company}
                                                onChange={(e) => setCompany(e.target.value)}
                                                placeholder="Your company"
                                                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                            />
                                        </div>
                                    </div>

                                    {/* Relationship & LinkedIn Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                <Award size={14} /> Relationship
                                            </label>
                                            <select
                                                value={relationship}
                                                onChange={(e) => setRelationship(e.target.value)}
                                                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100"
                                            >
                                                <option value="">Select...</option>
                                                {RELATIONSHIP_OPTIONS.map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                <Linkedin size={14} /> LinkedIn
                                            </label>
                                            <input
                                                type="url"
                                                value={linkedin}
                                                onChange={(e) => setLinkedin(e.target.value)}
                                                placeholder="LinkedIn URL (optional)"
                                                className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                            />
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div>
                                        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                            <MessageSquare size={14} /> Your Testimonial <span className="text-red-400">*</span>
                                        </label>
                                        <textarea
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            placeholder="Share your experience working with me..."
                                            rows={4}
                                            className="w-full px-3 py-2.5 border border-gray-200 dark:border-white/[0.1] bg-[#ffffff] dark:bg-white/[0.07] rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-y"
                                        />
                                        <p className="text-xs text-gray-400 mt-1">{content.length}/500 characters</p>
                                    </div>

                                    {/* Rating */}
                                    <div>
                                        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Star size={14} /> Rating
                                        </label>
                                        <div className="flex items-center gap-1.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setRating(star)}
                                                    className="transition-transform hover:scale-110"
                                                >
                                                    <Star
                                                        size={24}
                                                        className={`transition-colors ${star <= rating
                                                            ? 'text-yellow-400 fill-yellow-400'
                                                            : 'text-gray-200 dark:text-gray-600 hover:text-yellow-200'
                                                            }`}
                                                    />
                                                </button>
                                            ))}
                                            <span className="text-sm text-gray-400 ml-1">{rating}/5</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="sticky bottom-0 backdrop-blur-xl border-t border-gray-200/30 dark:border-white/[0.06] px-6 py-4 flex items-center justify-end gap-3 rounded-b-2xl" style={{ backgroundColor: 'var(--modal-header-bg)' }}>
                                    <button
                                        onClick={handleClose}
                                        className="px-4 py-2.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 font-medium text-sm transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={submitting}
                                        className={`flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary-500 to-violet-500 text-white rounded-xl font-medium text-sm shadow-lg hover:shadow-xl transition-all ${submitting ? 'opacity-70 cursor-wait' : 'hover:scale-[1.02]'
                                            }`}
                                    >
                                        <Send size={16} />
                                        {submitting ? 'Submitting...' : 'Submit Testimonial'}
                                    </button>
                                </div>
                            </>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default TestimonialModal;
