import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound: React.FC = () => {
    const navigate = useNavigate();

    // Animated scatter plot dots
    const dots = Array.from({ length: 25 }, (_, i) => ({
        id: i,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 80,
        size: 4 + Math.random() * 8,
        delay: Math.random() * 0.5,
    }));

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
            {/* Floating gradient orbs */}
            <motion.div
                className="absolute top-20 -right-32 w-96 h-96 bg-gradient-to-br from-primary-200/30 to-violet-200/20 rounded-full blur-3xl"
                animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
                transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
                className="absolute bottom-20 -left-32 w-80 h-80 bg-gradient-to-br from-blue-200/20 to-cyan-200/20 rounded-full blur-3xl"
                animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
                transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
            />

            <div className="relative z-10 text-center max-w-2xl mx-auto px-6">
                {/* Animated Scatter Plot with Missing Dot */}
                <motion.div
                    className="relative mx-auto mb-8 w-72 h-72 md:w-80 md:h-80"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
                >
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                        {/* Grid lines */}
                        {[20, 40, 60, 80].map((v) => (
                            <React.Fragment key={v}>
                                <line x1={v} y1={5} x2={v} y2={95} stroke="rgba(148, 163, 184, 0.15)" strokeWidth="0.5" />
                                <line x1={5} y1={v} x2={95} y2={v} stroke="rgba(148, 163, 184, 0.15)" strokeWidth="0.5" />
                            </React.Fragment>
                        ))}

                        {/* Axes */}
                        <line x1={10} y1={90} x2={90} y2={90} stroke="rgba(148, 163, 184, 0.4)" strokeWidth="0.8" />
                        <line x1={10} y1={10} x2={10} y2={90} stroke="rgba(148, 163, 184, 0.4)" strokeWidth="0.8" />

                        {/* Data dots */}
                        {dots.map((dot) => (
                            <motion.circle
                                key={dot.id}
                                cx={dot.x}
                                cy={dot.y}
                                r={dot.size / 2}
                                fill="#6366F1"
                                opacity={0.5}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 0.5 }}
                                transition={{ delay: 0.3 + dot.delay, duration: 0.4, type: 'spring' }}
                            />
                        ))}

                        {/* Missing dot with pulsing indicator */}
                        <motion.circle
                            cx={55}
                            cy={45}
                            r={5}
                            fill="none"
                            stroke="#EF4444"
                            strokeWidth="1.5"
                            strokeDasharray="3,3"
                            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        />
                        <motion.text
                            x={55}
                            y={38}
                            textAnchor="middle"
                            className="text-[5px] fill-red-400 font-medium"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1 }}
                        >
                            ?
                        </motion.text>
                    </svg>
                </motion.div>

                {/* 404 Text */}
                <motion.h1
                    className="text-7xl md:text-8xl font-bold bg-gradient-to-r from-primary-600 via-primary-500 to-violet-500 bg-clip-text text-transparent mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                >
                    404
                </motion.h1>

                <motion.h2
                    className="text-xl md:text-2xl font-serif font-bold text-gray-800 mb-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                >
                    This data point doesn't exist in our dataset
                </motion.h2>

                <motion.p
                    className="text-gray-600 mb-8 max-w-md mx-auto"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                >
                    Looks like the row you're looking for returned <code className="bg-primary-50 text-primary-600 px-1.5 py-0.5 rounded text-sm font-mono">NULL</code>. Let's get you back to the main dataset.
                </motion.p>

                {/* CTAs */}
                <motion.div
                    className="flex items-center justify-center gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                >
                    <motion.button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-medium shadow-sm hover:shadow-md hover:border-primary-200 transition-all"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </motion.button>
                    <motion.button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium shadow-lg hover:shadow-xl transition-all"
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Home size={18} />
                        Home Page
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
};

export default NotFound;
