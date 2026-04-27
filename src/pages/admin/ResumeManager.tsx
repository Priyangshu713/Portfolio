import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Save, ExternalLink, FileText, UploadCloud, FileUp } from 'lucide-react';
import { getSetting, setSetting } from '../../lib/settingsStorage';
import { supabase } from '../../lib/supabaseClient';

const ResumeManager: React.FC = () => {
    const [resumeUrl, setResumeUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [lastUpdated, setLastUpdated] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadResumeUrl();
    }, []);

    const loadResumeUrl = async () => {
        setLoading(true);
        const [url, updatedAt] = await Promise.all([
            getSetting('resume_url'),
            getSetting('resume_updated_at')
        ]);

        if (url) setResumeUrl(url);
        if (updatedAt) setLastUpdated(updatedAt);

        setLoading(false);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            if (file.type !== 'application/pdf') {
                setMessage({ type: 'error', text: 'Please select a valid PDF file.' });
                return;
            }
            setSelectedFile(file);
            setMessage({ type: '', text: '' });
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();

        // If there's no selected file but they hit save, we could just save the URL text input if we kept it.
        // But since we are strictly doing file uploads now:
        if (!selectedFile) {
            setMessage({ type: 'error', text: 'Please select a PDF file to upload first.' });
            return;
        }

        setUploading(true);
        setMessage({ type: '', text: '' });

        try {
            const fileName = 'Priyangshu_resume.pdf';

            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('resumes')
                .upload(fileName, selectedFile, {
                    upsert: true,
                    contentType: 'application/pdf',
                    cacheControl: '3600'
                });

            if (uploadError) throw uploadError;

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('resumes')
                .getPublicUrl(fileName);

            // Break cache on URL visually (Supabase URLs are static, browser caches PDFs)
            const cacheBustedUrl = `${publicUrl}?t=${new Date().getTime()}`;

            // Save to settings db
            const now = new Date().toISOString();
            const [urlSuccess, timeSuccess] = await Promise.all([
                setSetting('resume_url', cacheBustedUrl),
                setSetting('resume_updated_at', now)
            ]);

            if (urlSuccess && timeSuccess) {
                setResumeUrl(cacheBustedUrl);
                setLastUpdated(now);
                setMessage({ type: 'success', text: 'Resume uploaded and published successfully!' });
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
                setTimeout(() => setMessage({ type: '', text: '' }), 4000);
            } else {
                throw new Error('Failed to update settings database with new data.');
            }
        } catch (error: any) {
            console.error('Upload Error:', error);
            setMessage({ type: 'error', text: error.message || 'Failed to upload resume. Make sure the "resumes" bucket exists and is public.' });
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-serif font-bold text-gray-900">Resume Manager</h1>
                <p className="text-gray-500 mt-2">Manage your active CV document. Changes instantly reflect on the main site.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Upload Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 h-fit"
                >
                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                            <UploadCloud size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Upload New Resume</h2>
                            <p className="text-sm text-gray-500">
                                Last Updated: <span className="font-semibold text-primary-600">
                                    {lastUpdated ? new Date(lastUpdated).toLocaleDateString('en-GB') : 'Unknown'}
                                </span>
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleUpload} className="space-y-6">

                        {/* Drag and Drop / File Input Zone */}
                        <div className="w-full">
                            <label
                                htmlFor="resume-upload"
                                className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl cursor-pointer transition-all ${selectedFile
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400'
                                    }`}
                            >
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    {selectedFile ? (
                                        <>
                                            <FileText className="w-10 h-10 text-primary-600 mb-3" />
                                            <p className="mb-2 text-sm text-primary-700 font-semibold">{selectedFile.name}</p>
                                            <p className="text-xs text-primary-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                        </>
                                    ) : (
                                        <>
                                            <FileUp className="w-10 h-10 text-gray-400 mb-3" />
                                            <p className="mb-2 text-sm text-gray-500 font-medium">
                                                <span className="font-semibold text-primary-600">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-gray-400">PDF documents only (MAX. 10MB)</p>
                                        </>
                                    )}
                                </div>
                                <input 
                                    id="resume-upload"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    ref={fileInputRef}
                                />
                            </label>
                        </div>

                        {message.text && (
                            <div className={`p-4 rounded-xl text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                {message.text}
                            </div>
                        )}

                        <div className="pt-2 flex justify-end">
                            <button
                                type="submit"
                                disabled={uploading || !selectedFile}
                                className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center"
                            >
                                {uploading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        Uploading to Cloud...
                                    </>
                                ) : (
                                        <>
                                            <Save size={20} />
                                            Update Resume
                                        </>
                                )}
                            </button>
                        </div>
                    </form>
                </motion.div>

                {/* Live Preview Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full min-h-[500px] overflow-hidden"
                >
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                        <div className="flex items-center gap-2 text-gray-700">
                            <FileText size={18} className="text-primary-500" />
                            <span className="font-semibold text-sm">Active Document Preview</span>
                        </div>
                        {resumeUrl && (
                            <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm transition-colors"
                            >
                                <ExternalLink size={14} /> Open Target
                            </a>
                        )}
                    </div>

                    <div className="flex-1 bg-gray-100 relative">
                        {resumeUrl ? (
                            <iframe
                                src={resumeUrl.includes('supabase') ? `${resumeUrl}&view=fitH` : resumeUrl}
                                className="w-full h-full absolute inset-0 border-0"
                                title="Resume Preview"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center">
                                <FileText size={48} className="mb-4 text-gray-300" />
                                <p className="font-medium text-gray-500">No Resume Configured</p>
                                <p className="text-sm mt-2">Upload a PDF to see the live preview here.</p>
                            </div>
                        )}
                    </div>
                </motion.div>

            </div>
        </div>
    );
};

export default ResumeManager;
