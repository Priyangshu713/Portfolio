import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecruiterMode } from './RecruiterModeContext';
import { Zap, ArrowRight, X, Lock, Shield } from 'lucide-react';

const RecruiterGateOverlay: React.FC = () => {
  const { showEmailGate, setShowEmailGate, submitEmail, showActivation, isRecruiterMode, toggleRecruiterMode } = useRecruiterMode();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email');
      return;
    }

    setIsSubmitting(true);
    await submitEmail(email.trim());
    setIsSubmitting(false);
    setEmail('');
  };

  return (
    <>
      {/* ─── Email Gate Modal ──────────────────────────────────── */}
      <AnimatePresence>
        {showEmailGate && (
          <motion.div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setShowEmailGate(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Modal */}
            <motion.div
              className="relative w-full max-w-md bg-white dark:bg-gray-950 border border-gray-200 dark:border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/50"
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Top gradient accent */}
              <div className="h-1 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500" />

              {/* Close button */}
              <button
                onClick={() => setShowEmailGate(false)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all"
              >
                <X size={14} />
              </button>

              <div className="p-8">
                {/* Icon */}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-500/20 dark:to-purple-500/20 border border-primary-200 dark:border-primary-500/20 flex items-center justify-center mx-auto mb-5">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Shield size={24} className="text-primary-600 dark:text-primary-400" />
                  </motion.div>
                </div>

                {/* Title */}
                <h2 className="text-xl font-serif font-bold text-gray-900 dark:text-white text-center mb-2">
                  Recruiter Access
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center leading-relaxed mb-6">
                  Enter your work email to unlock the recruiter snapshot — a minimal, 30-second overview of my qualifications.
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(''); }}
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm"
                      placeholder="your.name@company.com"
                      autoFocus
                      autoComplete="email"
                    />
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-500 dark:text-red-400 text-xs mt-2 ml-1"
                      >
                        {error}
                      </motion.p>
                    )}
                  </div>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-primary-500 to-purple-600 text-white font-semibold text-sm shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 disabled:opacity-50 transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Zap size={16} />
                        Unlock Recruiter Mode
                        <ArrowRight size={14} />
                      </>
                    )}
                  </motion.button>
                </form>

                {/* Privacy note */}
                <p className="text-[10px] text-gray-500 dark:text-gray-600 text-center mt-4 flex items-center justify-center gap-1">
                  <Lock size={8} />
                  Your email is stored securely and only used to track professional interest.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Activation Screen ─────────────────────────────────── */}
      <AnimatePresence>
        {showActivation && (
          <motion.div
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-center overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Base dark background */}
            <motion.div
              className="absolute inset-0 bg-white dark:bg-gray-950"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />

            {/* Circular Expansion Premium Wipe */}
            <motion.div
              className="absolute inset-0 bg-gray-950/90 dark:bg-black/90 backdrop-blur-xl z-0"
              initial={{ clipPath: 'circle(0% at 50% 50%)' }}
              animate={{ clipPath: 'circle(150% at 50% 50%)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Premium grid lines on the expansion */}
              <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}
              />
            </motion.div>

            {/* Content */}
            <motion.div
              className="relative z-10 text-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -30 }}
              transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Pulsing zap icon */}
              <motion.div
                className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/30 flex items-center justify-center mx-auto mb-8 relative"
                animate={{ scale: [1, 1.15, 1], boxShadow: ['0 0 0px rgba(99,102,241,0)', '0 0 80px rgba(99,102,241,0.4)', '0 0 0px rgba(99,102,241,0)'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/20 to-transparent rounded-full animate-spin-slow" />
                <Zap size={36} className="text-primary-400 relative z-10" />
              </motion.div>

              <motion.h1
                className="text-4xl md:text-5xl font-serif font-bold text-white mb-4 tracking-tight"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                Recruiter Mode Activated
              </motion.h1>

              <motion.p
                className="text-gray-400 text-sm md:text-base font-medium tracking-wide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.5 }}
              >
                COMPILING PERSONALIZED SNAPSHOT...
              </motion.p>

              {/* Loading bar */}
              <motion.div
                className="w-64 h-1.5 bg-white/10 rounded-full mx-auto mt-8 overflow-hidden relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0 }}
              >
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 1.0, duration: 1.5, ease: 'easeInOut' }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Exit Recruiter Mode Floating Button ───────────────── */}
      <AnimatePresence>
        {isRecruiterMode && !showActivation && (
          <motion.button
            onClick={toggleRecruiterMode}
            className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 px-4 py-2.5 rounded-full bg-gray-900 dark:bg-white/10 backdrop-blur-xl border border-white/10 text-white text-xs font-bold shadow-2xl shadow-black/30 hover:bg-gray-800 dark:hover:bg-white/15 transition-all"
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-sm">🎨</span>
            View Full Portfolio
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default RecruiterGateOverlay;
