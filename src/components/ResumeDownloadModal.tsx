import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, User, Mail, Loader2, CheckCircle2 } from 'lucide-react';
import { logResumeDownload } from '../lib/resumeTracking';

interface ResumeDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl: string;
}

const INTENT_OPTIONS = [
  { value: 'recruiter', label: '🎯 Hiring / Recruiting' },
  { value: 'collaboration', label: '🤝 Collaboration' },
  { value: 'networking', label: '🌐 Professional Networking' },
  { value: 'reference', label: '📋 Personal Reference' },
  { value: 'curious', label: '👀 Just Curious' },
];

const ResumeDownloadModal: React.FC<ResumeDownloadModalProps> = ({ isOpen, onClose, resumeUrl }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [intent, setIntent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  const handleDownload = async (isAnonymous: boolean) => {
    setIsLoading(true);
    
    await logResumeDownload(
      isAnonymous ? '' : name, 
      isAnonymous ? '' : email,
      isAnonymous ? '' : intent
    );
    
    window.open(resumeUrl, '_blank');
    
    setIsLoading(false);
    
    if (!isAnonymous && (name || email)) {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
        setName('');
        setEmail('');
        setIntent('');
        setShowValidation(false);
      }, 1800);
    } else {
      onClose();
      setShowValidation(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate: at least name or email must be filled for "Connect & Download"
    if (!name.trim() && !email.trim()) {
      setShowValidation(true);
      return;
    }
    setShowValidation(false);
    handleDownload(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md z-[100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed left-1/2 top-1/2 w-full max-w-[440px] z-[101] px-4"
            style={{ x: '-50%', y: '-50%' }}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="relative rounded-3xl overflow-hidden
              bg-white dark:bg-gray-900/40 dark:backdrop-blur-2xl
              shadow-[0_25px_60px_-12px_rgba(0,0,0,0.25)] dark:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.8)]
              border border-gray-200 dark:border-white/10"
            >
              {/* Close */}
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full 
                  bg-gray-100 dark:bg-gray-800 
                  hover:bg-gray-200 dark:hover:bg-gray-700 
                  flex items-center justify-center transition-colors"
              >
                <X size={16} className="text-gray-500 dark:text-gray-400" />
              </button>

              {/* Success State */}
              <AnimatePresence>
                {showSuccess && (
                  <motion.div
                    className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white dark:bg-gray-900 rounded-3xl"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', damping: 12, delay: 0.1 }}
                    >
                      <CheckCircle2 size={56} className="text-green-500 mb-4" />
                    </motion.div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">Thanks for connecting!</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Your resume is opening now…</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Header */}
              <div className="px-7 pt-7 pb-2">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <Download size={20} className="text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Grab My Resume</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Completely optional — feel free to skip!</p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="px-7 pb-7 pt-4">
                {/* Intent Chips */}
                <div className="mb-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2.5">
                    What brings you here?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {INTENT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setIntent(intent === option.value ? '' : option.value)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                          intent === option.value
                            ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-300 dark:border-primary-500 text-primary-700 dark:text-primary-300 shadow-sm'
                            : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Validation message */}
                {showValidation && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-500 dark:text-red-400 mb-3 font-medium"
                  >
                    Please enter your name or email, or click "skip and download anonymously" below.
                  </motion.p>
                )}

                {/* Input Fields — autocomplete enabled for browser autofill */}
                <div className="space-y-3 mb-5">
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setShowValidation(false); }}
                      autoComplete="name"
                      name="name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm
                        bg-gray-50 dark:bg-gray-800
                        border border-gray-200 dark:border-gray-700
                        text-gray-900 dark:text-white
                        placeholder-gray-400 dark:placeholder-gray-500
                        focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 dark:focus:border-primary-500
                        transition-all outline-none"
                      placeholder="Your name"
                    />
                  </div>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setShowValidation(false); }}
                      autoComplete="email"
                      name="email"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm
                        bg-gray-50 dark:bg-gray-800
                        border border-gray-200 dark:border-gray-700
                        text-gray-900 dark:text-white
                        placeholder-gray-400 dark:placeholder-gray-500
                        focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 dark:focus:border-primary-500
                        transition-all outline-none"
                      placeholder="Email or LinkedIn URL"
                    />
                  </div>
                </div>

                {/* Primary CTA — big, accent colored, unmissable */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl text-[15px] font-semibold
                    text-white 
                    bg-primary-600 hover:bg-primary-700 active:bg-primary-800
                    dark:bg-primary-500 dark:hover:bg-primary-600
                    flex items-center justify-center gap-2.5
                    shadow-lg shadow-primary-500/25
                    transition-all"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                  Connect & Download
                </button>

                {/* Skip link — small, subtle, barely visible */}
                <button
                  type="button"
                  onClick={() => handleDownload(true)}
                  disabled={isLoading}
                  className="w-full mt-2 py-1.5 text-[11px] text-gray-400 dark:text-gray-600 
                    hover:text-gray-500 dark:hover:text-gray-500 
                    transition-colors text-center"
                >
                  or skip and download anonymously
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ResumeDownloadModal;
