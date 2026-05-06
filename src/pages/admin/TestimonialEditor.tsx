import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Save, Check, User, Briefcase, Building2, MessageSquare, Linkedin, Award, Sparkles } from 'lucide-react';
import { Testimonial } from '../../data/testimonials';
import { getTestimonialById, createTestimonial, updateTestimonial } from '../../lib/testimonialStorage';

const RELATIONSHIP_OPTIONS = ['Professor', 'Manager', 'Colleague', 'Client', 'Mentor', 'Collaborator', 'Other'];

const TestimonialEditor: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Form state
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [company, setCompany] = useState('');
    const [content, setContent] = useState('');
    const [rating, setRating] = useState(5);
    const [linkedIn, setLinkedIn] = useState('');
    const [relationship, setRelationship] = useState('');
    const [featured, setFeatured] = useState(false);
    const [image, setImage] = useState('');
    const [companyLogo, setCompanyLogo] = useState('');
    const [companyLogoOpacity, setCompanyLogoOpacity] = useState(0.08);

    // Load existing testimonial for editing
    useEffect(() => {
        if (isEditing && id) {
            const load = async () => {
                const testimonial = await getTestimonialById(parseInt(id));
                if (testimonial) {
                    setName(testimonial.name);
                    setRole(testimonial.role);
                    setCompany(testimonial.company);
                    setContent(testimonial.content);
                    setRating(testimonial.rating || 5);
                    setLinkedIn(testimonial.linkedIn || '');
                    setRelationship(testimonial.relationship || '');
                    setFeatured(testimonial.featured || false);
                    setImage(testimonial.image || '');
                    setCompanyLogo(testimonial.companyLogo || '');
                    setCompanyLogoOpacity(testimonial.companyLogoOpacity ?? 0.08);
                }
                setLoading(false);
            };
            load();
        }
    }, [id, isEditing]);

    const handleSave = async () => {
        if (!name.trim() || !role.trim() || !company.trim() || !content.trim()) {
            alert('Please fill in Name, Role, Company, and Content.');
            return;
        }

        setSaving(true);

        const testimonialData: Omit<Testimonial, 'id'> = {
            name: name.trim(),
            role: role.trim(),
            company: company.trim(),
            content: content.trim(),
            rating,
            linkedIn: linkedIn.trim() || undefined,
            relationship: relationship || undefined,
            featured,
            image: image.trim() || undefined,
            companyLogo: companyLogo.trim() || undefined,
            companyLogoOpacity: companyLogo.trim() ? companyLogoOpacity : undefined,
            isVisible: true,
        };

        if (isEditing && id) {
            await updateTestimonial(parseInt(id), testimonialData);
        } else {
            await createTestimonial(testimonialData);
        }

        setSaving(false);
        setSaved(true);

        setTimeout(() => {
            navigate('/admin/testimonials');
        }, 1200);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading testimonial...</div>;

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
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isEditing ? 'Edit Testimonial' : 'Add Testimonial'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {isEditing ? 'Update the testimonial details' : 'Add a new testimonial to your portfolio'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleSave}
                    disabled={saving || saved}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium shadow-lg transition-all ${
                        saved
                            ? 'bg-green-500 text-white shadow-green-500/30'
                            : 'bg-primary-600 text-white shadow-primary-500/30 hover:bg-primary-700'
                    } ${saving ? 'opacity-70 cursor-wait' : ''}`}
                >
                    <AnimatePresence mode="wait">
                        {saved ? (
                            <motion.span
                                key="check"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="flex items-center gap-2"
                            >
                                <Check size={20} />
                                Saved!
                            </motion.span>
                        ) : (
                            <motion.span
                                key="save"
                                initial={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Save size={20} />
                                {saving ? 'Saving...' : 'Save Testimonial'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>

            {/* Form */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <User size={16} />
                            Name *
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Role */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Briefcase size={16} />
                            Role *
                        </label>
                        <input
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="Senior Data Scientist"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Company */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Building2 size={16} />
                            Company *
                        </label>
                        <input
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Google"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Relationship */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Award size={16} />
                            Relationship
                        </label>
                        <select
                            value={relationship}
                            onChange={(e) => setRelationship(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all bg-white"
                        >
                            <option value="">Select relationship...</option>
                            {RELATIONSHIP_OPTIONS.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

                    {/* LinkedIn */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Linkedin size={16} />
                            LinkedIn Profile URL
                        </label>
                        <input
                            type="url"
                            value={linkedIn}
                            onChange={(e) => setLinkedIn(e.target.value)}
                            placeholder="https://linkedin.com/in/johndoe"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Image URL */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <User size={16} />
                            Profile Image URL
                        </label>
                        <input
                            type="url"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                            placeholder="https://example.com/photo.jpg (optional)"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Company Logo URL */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Building2 size={16} />
                            Company Logo URL
                        </label>
                        <input
                            type="url"
                            value={companyLogo}
                            onChange={(e) => setCompanyLogo(e.target.value)}
                            placeholder="https://example.com/logo.png (optional watermark)"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Logo Opacity */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Sparkles size={16} />
                            Logo Watermark Opacity
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="0.02"
                                max="0.25"
                                step="0.01"
                                value={companyLogoOpacity}
                                onChange={(e) => setCompanyLogoOpacity(parseFloat(e.target.value))}
                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                            />
                            <span className="text-sm font-mono text-gray-500 w-12 text-right">{(companyLogoOpacity * 100).toFixed(0)}%</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Lower = more subtle. Logo fades from top to bottom of card.</p>
                    </div>
                </div>

                {/* Content */}
                <div className="mt-6">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <MessageSquare size={16} />
                        Testimonial Content *
                    </label>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write the testimonial content here..."
                        rows={5}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-y"
                    />
                </div>

                {/* Rating & Featured */}
                <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-8">
                    {/* Star Rating */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                            <Star size={16} />
                            Rating
                        </label>
                        <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="transition-transform hover:scale-110"
                                >
                                    <Star
                                        size={28}
                                        className={`transition-colors ${
                                            star <= rating
                                                ? 'text-yellow-400 fill-yellow-400'
                                                : 'text-gray-200 hover:text-yellow-200'
                                        }`}
                                    />
                                </button>
                            ))}
                            <span className="text-sm text-gray-400 ml-2">{rating}/5</span>
                        </div>
                    </div>

                    {/* Featured Toggle */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                            ✨ Featured
                        </label>
                        <button
                            type="button"
                            onClick={() => setFeatured(!featured)}
                            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                                featured ? 'bg-purple-500' : 'bg-gray-200'
                            }`}
                        >
                            <span
                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                                    featured ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>
                </div>

                {/* Preview */}
                {name && (
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <h3 className="text-sm font-medium text-gray-500 mb-4">Preview</h3>
                        <div className="bg-gray-50 rounded-xl p-6">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                                    style={{ background: `linear-gradient(135deg, hsl(${name.charCodeAt(0) * 5 % 360}, 70%, 60%), hsl(${name.charCodeAt(0) * 5 % 360 + 40}, 70%, 50%))` }}
                                >
                                    {image ? (
                                        <img src={image} alt={name} className="w-full h-full rounded-full object-cover" />
                                    ) : (
                                        name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                                    )}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900">{name}</h4>
                                    <p className="text-sm text-gray-500">{role}{company && ` at ${company}`}</p>
                                    {rating > 0 && (
                                        <div className="flex items-center gap-0.5 mt-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={12} className={i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                                            ))}
                                        </div>
                                    )}
                                    {content && <p className="text-gray-600 text-sm mt-2 italic">"{content}"</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TestimonialEditor;
