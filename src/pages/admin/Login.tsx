import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, Clock, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabaseClient';

const LOCKOUT_LEVELS = [1, 5, 10, 60]; // Minutes
const MAX_ATTEMPTS_INITIAL = 5;

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [lockoutEndTime, setLockoutEndTime] = useState<number | null>(null);
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Check if already logged in
    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                navigate('/admin');
            }
        };
        checkSession();
    }, [navigate]);

    // Add admin-panel class to body so global cursor:none rule is scoped out
    useEffect(() => {
        document.body.classList.add('admin-panel');
        return () => {
            document.body.classList.remove('admin-panel');
        };
    }, []);

    // Load lockout state from local storage
    useEffect(() => {
        const storedLockout = localStorage.getItem('loginLockoutEndTime');
        if (storedLockout) {
            const end = parseInt(storedLockout, 10);
            if (end > Date.now()) {
                setLockoutEndTime(end);
            } else {
                localStorage.removeItem('loginLockoutEndTime');
            }
        }
    }, []);

    // Countdown Timer
    useEffect(() => {
        if (!lockoutEndTime) return;

        const interval = setInterval(() => {
            const diff = lockoutEndTime - Date.now();
            if (diff <= 0) {
                setLockoutEndTime(null);
                setTimeLeft('');
                localStorage.removeItem('loginLockoutEndTime');
            } else {
                const minutes = Math.floor(diff / 60000);
                const seconds = Math.floor((diff % 60000) / 1000);
                setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [lockoutEndTime]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (lockoutEndTime || loading) return;

        setLoading(true);
        setError('');

        const { error: authError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });

        setLoading(false);

        if (!authError) {
        // Success — clear all lockout data
            localStorage.removeItem('loginAttempts');
            localStorage.removeItem('loginLockoutLevel');
            localStorage.removeItem('loginLockoutEndTime');
            navigate('/admin');
        } else {
            // Failed login — apply lockout logic
            const currentLevel = parseInt(localStorage.getItem('loginLockoutLevel') || '0', 10);
            const currentAttempts = parseInt(localStorage.getItem('loginAttempts') || '0', 10) + 1;

            const maxAttempts = currentLevel === 0 ? MAX_ATTEMPTS_INITIAL : 1;

            if (currentAttempts >= maxAttempts) {
                const durationMinutes = LOCKOUT_LEVELS[Math.min(currentLevel, LOCKOUT_LEVELS.length - 1)];
                const newLockoutEnd = Date.now() + durationMinutes * 60 * 1000;

                setLockoutEndTime(newLockoutEnd);
                localStorage.setItem('loginLockoutEndTime', newLockoutEnd.toString());

                const nextLevel = Math.min(currentLevel + 1, LOCKOUT_LEVELS.length - 1);
                localStorage.setItem('loginLockoutLevel', nextLevel.toString());
                localStorage.setItem('loginAttempts', '0');

                setError(`Too many failed attempts. Locked for ${durationMinutes} minute(s).`);
            } else {
                localStorage.setItem('loginAttempts', currentAttempts.toString());
                const remaining = maxAttempts - currentAttempts;
                setError(`Invalid credentials. ${remaining} attempt(s) remaining.`);
            }
            setPassword('');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            {/* Force default cursor */}
            <style>{`
                .custom-cursor { display: none !important; }
                body, input, button { cursor: auto !important; }
            `}</style>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${lockoutEndTime ? 'bg-red-100' : 'bg-primary-100'}`}>
                        {lockoutEndTime ? (
                            <Clock className="text-red-600" size={32} />
                        ) : (
                            <Lock className="text-primary-600" size={32} />
                        )}
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {lockoutEndTime ? 'System Locked' : 'Admin Access'}
                    </h1>
                    <p className="text-gray-500 mt-2">
                        {lockoutEndTime
                            ? 'Please wait before trying again.'
                            : 'Sign in with your admin credentials.'}
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <span className="flex items-center gap-2"><Mail size={14} /> Email</span>
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all disabled:bg-gray-100"
                            placeholder="admin@example.com"
                            required
                            disabled={!!lockoutEndTime}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all disabled:bg-gray-100"
                            placeholder="Enter password"
                            required
                            disabled={!!lockoutEndTime}
                        />
                    </div>

                    {error && !lockoutEndTime && (
                        <div className="flex items-center gap-2 text-red-500 text-sm justify-center bg-red-50 p-3 rounded-lg">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    {lockoutEndTime ? (
                        <div className="w-full py-3 bg-gray-100 text-gray-500 rounded-lg font-bold text-center border border-gray-200">
                            Try again in {timeLeft}
                        </div>
                    ) : (
                        <button
                            type="submit"
                                disabled={loading}
                                className={`w-full py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-lg font-bold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all ${loading ? 'opacity-70 cursor-wait' : ''}`}
                        >
                                {loading ? 'Signing in...' : 'Login'}
                        </button>
                    )}

                    <div className="text-center">
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="text-sm text-gray-400 hover:text-gray-600"
                        >
                            Back to Portfolio
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default LoginPage;
