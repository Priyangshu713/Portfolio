import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, GripVertical, Mail, Phone, MapPin, Link2, AlertCircle, CheckCircle } from 'lucide-react';
import { ContactInfo, getContactInfo, saveContactInfo, getSocialLinks, saveSocialLinks } from '../../lib/contactSocialStorage';
import { SocialLink } from '../../types';

const ICON_OPTIONS = [
    { value: 'github', label: 'GitHub' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'mail', label: 'Email' },
    { value: 'twitter', label: 'Twitter / X' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'dribbble', label: 'Dribbble' },
    { value: 'globe', label: 'Website' },
];

const ContactSocialManager: React.FC = () => {
    const [contactInfo, setContactInfo] = useState<ContactInfo>({
        email: '',
        phone: '',
        locationText: '',
        locationUrl: '',
    });
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [savingContact, setSavingContact] = useState(false);
    const [savingSocial, setSavingSocial] = useState(false);
    const [message, setMessage] = useState<{ type: string; text: string; section: string }>({ type: '', text: '', section: '' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const [contact, social] = await Promise.all([
            getContactInfo(),
            getSocialLinks(),
        ]);
        setContactInfo(contact);
        setSocialLinks(social);
        setLoading(false);
    };

    const showMessage = (type: string, text: string, section: string) => {
        setMessage({ type, text, section });
        setTimeout(() => setMessage({ type: '', text: '', section: '' }), 4000);
    };

    // ── Contact Info Handlers ────────────────────────────────────

    const handleContactChange = (field: keyof ContactInfo, value: string) => {
        setContactInfo(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveContact = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!contactInfo.email.trim() || !contactInfo.phone.trim()) {
            showMessage('error', 'Email and Phone are required.', 'contact');
            return;
        }
        setSavingContact(true);
        const success = await saveContactInfo(contactInfo);
        if (success) {
            showMessage('success', 'Contact information saved successfully!', 'contact');
        } else {
            showMessage('error', 'Failed to save contact information. Please try again.', 'contact');
        }
        setSavingContact(false);
    };

    // ── Social Links Handlers ────────────────────────────────────

    const handleSocialChange = (index: number, field: keyof SocialLink, value: string) => {
        setSocialLinks(prev => prev.map((link, i) => i === index ? { ...link, [field]: value } : link));
    };

    const handleAddSocial = () => {
        setSocialLinks(prev => [...prev, { name: '', url: '', icon: 'globe' }]);
    };

    const handleRemoveSocial = (index: number) => {
        setSocialLinks(prev => prev.filter((_, i) => i !== index));
    };

    const handleMoveSocial = (index: number, direction: 'up' | 'down') => {
        const newLinks = [...socialLinks];
        const swap = direction === 'up' ? index - 1 : index + 1;
        if (swap < 0 || swap >= newLinks.length) return;
        [newLinks[index], newLinks[swap]] = [newLinks[swap], newLinks[index]];
        setSocialLinks(newLinks);
    };

    const handleSaveSocial = async () => {
        const valid = socialLinks.every(l => l.name.trim() && l.url.trim());
        if (!valid) {
            showMessage('error', 'All social links must have a name and URL.', 'social');
            return;
        }
        setSavingSocial(true);
        const success = await saveSocialLinks(socialLinks);
        if (success) {
            showMessage('success', 'Social links saved successfully!', 'social');
        } else {
            showMessage('error', 'Failed to save social links. Please try again.', 'social');
        }
        setSavingSocial(false);
    };

    // ── Message Banner ───────────────────────────────────────────

    const MessageBanner = ({ section }: { section: string }) => {
        if (!message.text || message.section !== section) return null;
        return (
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl text-sm flex items-center gap-2 ${message.type === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-100'
                    : 'bg-red-50 text-red-700 border border-red-100'
                    }`}
            >
                {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {message.text}
            </motion.div>
        );
    };

    // ── Loading State ────────────────────────────────────────────

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-serif font-bold text-gray-900">Contact & Social</h1>
                <p className="text-gray-500 mt-2">Manage your contact details and social media links displayed on the portfolio.</p>
            </div>

            <div className="space-y-8">

                {/* ────────────── Contact Information ────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8"
                >
                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                            <Mail size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Contact Information</h2>
                            <p className="text-sm text-gray-500">Email, phone, and location shown on the Contact section.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSaveContact} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Email */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Mail size={14} /> Email <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={contactInfo.email}
                                    onChange={e => handleContactChange('email', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                    <Phone size={14} /> Phone <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={contactInfo.phone}
                                    onChange={e => handleContactChange('phone', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    placeholder="+91 XXXXXXXXXX"
                                    required
                                />
                            </div>
                        </div>

                        {/* Location Text */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <MapPin size={14} /> Location Text
                            </label>
                            <input
                                type="text"
                                value={contactInfo.locationText}
                                onChange={e => handleContactChange('locationText', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                placeholder="Based in City, State (Open to Remote & On-site)"
                            />
                        </div>

                        {/* Location URL */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Link2 size={14} /> Google Maps URL
                            </label>
                            <input
                                type="url"
                                value={contactInfo.locationUrl}
                                onChange={e => handleContactChange('locationUrl', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                                placeholder="https://www.google.com/maps/place/..."
                            />
                        </div>

                        <MessageBanner section="contact" />

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={savingContact}
                                className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {savingContact ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save Contact Info
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </motion.div>

                {/* ────────────── Social Links ────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8"
                >
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-100">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                                <Link2 size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Social Links</h2>
                                <p className="text-sm text-gray-500">Manage your social media profiles displayed on the site.</p>
                            </div>
                        </div>
                        <button
                            onClick={handleAddSocial}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-xl hover:bg-primary-100 transition-all"
                        >
                            <Plus size={16} />
                            Add Link
                        </button>
                    </div>

                    <div className="space-y-4">
                        {socialLinks.map((link, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 group"
                            >
                                {/* Reorder buttons */}
                                <div className="flex flex-col gap-1 pt-2">
                                    <button
                                        onClick={() => handleMoveSocial(index, 'up')}
                                        disabled={index === 0}
                                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                        title="Move up"
                                    >
                                        <GripVertical size={14} />
                                    </button>
                                </div>

                                {/* Fields */}
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {/* Icon Selector */}
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 mb-1 block">Icon</label>
                                        <select
                                            value={link.icon}
                                            onChange={e => handleSocialChange(index, 'icon', e.target.value)}
                                            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                                        >
                                            {ICON_OPTIONS.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Name */}
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 mb-1 block">Name</label>
                                        <input
                                            type="text"
                                            value={link.name}
                                            onChange={e => handleSocialChange(index, 'name', e.target.value)}
                                            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                                            placeholder="Platform name"
                                        />
                                    </div>

                                    {/* URL */}
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 mb-1 block">URL</label>
                                        <input
                                            type="text"
                                            value={link.url}
                                            onChange={e => handleSocialChange(index, 'url', e.target.value)}
                                            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>

                                {/* Delete */}
                                <button
                                    onClick={() => handleRemoveSocial(index)}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all mt-5"
                                    title="Remove link"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </motion.div>
                        ))}

                        {socialLinks.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <Link2 size={32} className="mx-auto mb-3 opacity-50" />
                                <p className="font-medium">No social links configured</p>
                                <p className="text-sm mt-1">Click "Add Link" to get started.</p>
                            </div>
                        )}
                    </div>

                    <MessageBanner section="social" />

                    <div className="flex justify-end pt-6 mt-4 border-t border-gray-100">
                        <button
                            onClick={handleSaveSocial}
                            disabled={savingSocial}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {savingSocial ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Save Social Links
                                </>
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ContactSocialManager;
