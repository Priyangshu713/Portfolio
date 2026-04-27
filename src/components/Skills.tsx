import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { fireConfetti } from '../utils/confetti';
import { Database, Award, Brain, Zap, Sparkles, ArrowRight, Users, Code, TrendingUp, LayoutGrid, Radar } from 'lucide-react';
import { skillCategories as fallbackSkillCategories } from '../data/skills';
import { getSkillCategories, SkillCategory as SupabaseSkillCategory } from '../lib/skillsStorage';
import ThanosText from './ThanosText';
import SkillRadarChart from './SkillRadarChart';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';

interface SkillsProps {
  isMusicPlaying?: boolean;
}

// Radial Progress Ring Component
const RadialProgress: React.FC<{
    percentage: number;
    size?: number;
    strokeWidth?: number;
    gradientId: string;
    delay?: number;
}> = ({ percentage, size = 80, strokeWidth = 6, gradientId, delay = 0 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

        return (
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="transform -rotate-90">
                    <defs>
                        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={percentage >= 85 ? '#10B981' : percentage >= 75 ? '#6366F1' : '#3B82F6'} />
                            <stop offset="100%" stopColor={percentage >= 85 ? '#059669' : percentage >= 75 ? '#C084FC' : '#1D4ED8'} />
                        </linearGradient>
                    </defs>
                    {/* Background circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeWidth}
                        className="text-gray-200/50"
                    />
                    {/* Progress circle */}
                    <motion.circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={`url(#${gradientId})`}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.2, delay, ease: [0.19, 1, 0.22, 1] }}
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.span
                        className="text-lg font-bold text-gray-800"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: delay + 0.5 }}
                    >
                        {percentage}%
                    </motion.span>
                </div>
            </div>
        );
    };

// 3D Tilt Card Component — disabled on mobile for performance
const TiltCard: React.FC<{
    children: React.ReactNode;
    className?: string;
}> = ({ children, className = '' }) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
    const [glare, setGlare] = useState({ x: 50, y: 50 });
    const isMobileDevice = typeof window !== 'undefined' && (window.innerWidth < 768 || 'ontouchstart' in window);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current || isMobileDevice) return; // Skip 3D tilt on mobile
        const card = cardRef.current;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
        setGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
    };

    const handleMouseLeave = () => {
        if (isMobileDevice) return;
        setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
        setGlare({ x: 50, y: 50 });
    };

        return (
            <div
                ref={cardRef}
                className={`relative transition-all duration-300 ease-out ${className}`}
                style={{ transform: isMobileDevice ? undefined : transform, transformStyle: isMobileDevice ? undefined : 'preserve-3d' }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                {/* Glare effect — hidden on mobile */}
                {!isMobileDevice && (
                  <div
                      className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none"
                      style={{
                          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.8) 0%, transparent 60%)`,
                      }}
                  />
                )}
                {children}
            </div>
        );
    };

// Hero Skill Card (Featured Skills)
const HeroSkillCard: React.FC<{
    skill: { name: string; level: number };
    index: number;
    categoryGradient: string;
}> = ({ skill, index, categoryGradient }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <motion.div
            className="group"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
        >
            <TiltCard>
                {/* Glow effect */}
                <motion.div
                    className={`absolute -inset-1 bg-gradient-to-r ${categoryGradient} rounded-3xl blur-xl opacity-0 group-hover:opacity-40 transition-all duration-500`}
                    animate={{ scale: isHovered ? 1.05 : 1 }}
                />

                {/* Card */}
                <div className="relative glass-card p-6 shadow-xl overflow-hidden">
                    {/* Subtle gradient background */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${categoryGradient} opacity-5`} />

                    {/* Animated border glow */}
                    <motion.div
                        className={`absolute inset-0 rounded-3xl`}
                        style={{
                            background: `linear-gradient(135deg, transparent 40%, ${skill.level >= 85 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(99, 102, 241, 0.3)'} 50%, transparent 60%)`,
                            backgroundSize: '200% 200%',
                        }}
                        animate={{
                            backgroundPosition: isHovered ? ['0% 0%', '100% 100%'] : '0% 0%',
                        }}
                        transition={{ duration: 2, repeat: isHovered ? Infinity : 0 }}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-4">
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-800 text-lg mb-1">{skill.name.split('(')[0].trim()}</h4>
                            {skill.name.includes('(') && (
                                <p className="text-sm text-gray-500">
                                    {skill.name.match(/\((.*?)\)/)?.[1]}
                                </p>
                            )}

                            {/* Skill level badge */}
                            <motion.div
                                className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-medium ${skill.level >= 85
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : skill.level >= 75
                                        ? 'bg-primary-100 text-primary-700'
                                        : 'bg-blue-100 text-blue-700'
                                    }`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.15 + 0.3 }}
                            >
                                {skill.level >= 85 ? (
                                    <><Sparkles size={12} /> Expert</>
                                ) : skill.level >= 75 ? (
                                    <><TrendingUp size={12} /> Advanced</>
                                ) : (
                                    <><Zap size={12} /> Proficient</>
                                )}
                            </motion.div>
                        </div>

                            <RadialProgress
                                percentage={skill.level}
                                size={80}
                                strokeWidth={6}
                                gradientId={`hero-skill-${index}`}
                                delay={index * 0.15}
                            />
                        </div>
                    </div>
                </TiltCard>
            </motion.div>
        );
    };

// Compact Skill Card
const SkillCard: React.FC<{
    skill: { name: string; level: number };
    index: number;
}> = ({ skill, index }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <motion.div
            className="group relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + index * 0.05, type: 'spring', stiffness: 150 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            whileHover={{ y: -4 }}
        >
            {/* Glow on hover */}
            <motion.div
                className="absolute -inset-0.5 bg-gradient-to-r from-primary-400/40 to-purple-400/40 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />

            <div className="relative glass-card p-4 transition-all duration-300 overflow-hidden">
                {/* Animated shimmer on hover */}
                <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full"
                    animate={{ x: isHovered ? '200%' : '-100%' }}
                    transition={{ duration: 0.8 }}
                />

                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800 text-sm truncate pr-2">
                            {skill.name.split('(')[0].trim()}
                        </span>
                        <span className={`text-sm font-bold ${skill.level >= 85 ? 'text-emerald-600' :
                            skill.level >= 75 ? 'text-primary-600' : 'text-blue-600'
                            }`}>
                            {skill.level}%
                        </span>
                    </div>

                        {/* Progress bar */}
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div
                                className={`h-full rounded-full ${skill.level >= 85 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                                    skill.level >= 75 ? 'bg-gradient-to-r from-primary-400 to-purple-400' :
                                        'bg-gradient-to-r from-blue-400 to-blue-500'
                                    }`}
                                initial={{ width: 0 }}
                                animate={{ width: `${skill.level}%` }}
                                transition={{ duration: 1, delay: 0.3 + index * 0.05, ease: [0.19, 1, 0.22, 1] }}
                            />
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    };

// Category Tab
const CategoryTab: React.FC<{
    category: { name: string; skills: { name: string; level: number }[] };
    isActive: boolean;
    onClick: () => void;
    index: number;
}> = ({ category, isActive, onClick, index }) => {
  const getCategoryIcon = (name: string) => {
    switch (name.toLowerCase()) {
        case 'data analytics': return <Database size={18} />;
        case 'business intelligence': return <Award size={18} />;
        case 'machine learning': return <Brain size={18} />;
        case 'other skills': return <Code size={18} />;
        case 'soft skills': return <Users size={18} />;
        default: return <Zap size={18} />;
    }
  };

        return (
            <motion.button
                className={`relative flex items-center gap-2 px-5 py-3 rounded-2xl font-medium text-sm whitespace-nowrap transition-all duration-300 ${isActive
                    ? 'text-white'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-white/50 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700/50'
                    }`}
                onClick={onClick}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: isActive ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                {/* Active background pill */}
                {isActive && (
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-primary-500 to-purple-500 rounded-2xl shadow-lg"
                        layoutId="activeTab"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                )}

                {/* Glow effect for active */}
                {isActive && (
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-primary-500/50 to-purple-500/50 rounded-2xl blur-xl"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        transition={{ duration: 0.3 }}
                    />
                )}

                <span className="relative z-10 flex items-center gap-2">
                    {getCategoryIcon(category.name)}
                    <span className="hidden sm:inline">{category.name}</span>
                </span>

                {/* Skill count badge */}
                <span className={`relative z-10 text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}>
                    {category.skills.length}
                </span>
            </motion.button>
        );
    };

const Skills: React.FC<SkillsProps> = ({ isMusicPlaying = false }) => {
    const mobilePerf = useMobileOptimizations();
    const [ref, inView] = useInView({ triggerOnce: false, threshold: 0.1 });
    const [titleRef, titleInView] = useInView({ triggerOnce: true, threshold: 0.5 });
    const [activeCategory, setActiveCategory] = useState(0);
    const [skillCategories, setSkillCategories] = useState(fallbackSkillCategories);
    const [viewMode, setViewMode] = useState<'cards' | 'chart'>('cards');

    useEffect(() => {
        getSkillCategories().then((cats: SupabaseSkillCategory[]) => {
            if (cats.length > 0) {
                setSkillCategories(cats.map(c => ({
                    name: c.name,
                    skills: c.skills.map(s => ({ name: s.name, icon: s.icon, level: s.level })),
                })));
            }
        });
    }, []);

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
        window.scrollTo({ top: section.offsetTop, behavior: 'smooth' });
    }
  };

    const currentCategory = skillCategories[activeCategory];
    const sortedSkills = [...currentCategory.skills].sort((a, b) => b.level - a.level);
    const heroSkills = sortedSkills.slice(0, 3);
    const otherSkills = sortedSkills.slice(3);

    const getCategoryGradient = (name: string) => {
        switch (name.toLowerCase()) {
            case 'data analytics': return 'from-blue-500 to-cyan-500';
            case 'business intelligence': return 'from-purple-500 to-pink-500';
            case 'machine learning': return 'from-emerald-500 to-teal-500';
            case 'other skills': return 'from-amber-500 to-orange-500';
            case 'soft skills': return 'from-rose-500 to-primary-500';
            default: return 'from-primary-500 to-purple-500';
        }
    };

    const avgLevel = Math.round(currentCategory.skills.reduce((a, s) => a + s.level, 0) / currentCategory.skills.length);
    const expertCount = currentCategory.skills.filter(s => s.level >= 85).length;
    const totalSkills = skillCategories.reduce((acc, cat) => acc + cat.skills.length, 0);

  return (
      <section id="skills" className="py-16 md:py-28 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50" />

          {/* Floating gradient orbs — disabled on mobile */}
          {!mobilePerf.disableFloatingDots && (
            <>
              <motion.div
                  className="absolute top-20 -left-32 w-96 h-96 bg-gradient-to-br from-primary-300/30 to-purple-300/20 rounded-full blur-3xl"
                  animate={{
                      x: [0, 30, 0],
                      y: [0, -20, 0],
                  }}
                  transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                  className="absolute bottom-20 -right-32 w-96 h-96 bg-gradient-to-br from-blue-300/20 to-cyan-300/20 rounded-full blur-3xl"
                  animate={{
                      x: [0, -30, 0],
                      y: [0, 20, 0],
                  }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary-100/30 to-transparent rounded-full blur-3xl"
                  animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              />
            </>
          )}

      <motion.div
        ref={ref}
              initial={{ opacity: 0 }}
              animate={{ opacity: inView ? 1 : 0 }}
              className="relative z-10 max-w-6xl mx-auto px-4"
      >
              {/* Header */}
        <motion.div
                  className="text-center mb-12 md:mb-16"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 30 }}
                  transition={{ duration: 0.6 }}
        >
                  <div className="flex justify-center mb-6">
                      <motion.div
                          className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-100/80 to-purple-100/80 backdrop-blur-sm text-primary-700 px-5 py-2.5 rounded-full text-sm font-medium border border-primary-200/50"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 }}
                      >
                          <Sparkles size={16} className="text-primary-500" />
                          Skills & Expertise
                      </motion.div>
                  </div>

          <h2
            ref={titleRef}
                      className={`text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 relative inline-block section-title ${titleInView ? 'animate-underline' : ''}`}
          >
            <ThanosText
                          normalText="My Arsenal of Skills"
                          funText="My Superpowers 💪"
              isFunMode={isMusicPlaying}
            />
          </h2>

                  <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-lg">
            <ThanosText
                          normalText="Battle-tested skills across data analytics, machine learning, and beyond. Each one honed through real projects with real impact."
                          funText="These aren't just buzzwords on a resume — I've actually USED these to build cool stuff! 🚀"
              isFunMode={isMusicPlaying}
            />
          </p>

                  {/* Stats bar */}
                  <motion.div
                      className="flex items-center justify-center gap-8 mt-8"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                  >
                      <div className="text-center">
                          <motion.div
                              className="text-3xl font-bold bg-gradient-to-r from-primary-500 to-purple-500 bg-clip-text text-transparent"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.5 }}
                          >
                              {totalSkills}+
                          </motion.div>
                          <div className="text-sm text-gray-500">Total Skills</div>
                      </div>
                      <div className="w-px h-10 bg-gray-200" />
                      <div className="text-center">
                          <motion.div
                              className="text-3xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.6 }}
                          >
                              {skillCategories.reduce((acc, cat) => acc + cat.skills.filter(s => s.level >= 85).length, 0)}
                          </motion.div>
                          <div className="text-sm text-gray-500">Expert Level</div>
                      </div>
                      <div className="w-px h-10 bg-gray-200" />
                      <div className="text-center">
                          <motion.div
                              className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.7 }}
                          >
                              {skillCategories.length}
                          </motion.div>
                          <div className="text-sm text-gray-500">Categories</div>
                      </div>
                  </motion.div>
        </motion.div>

              {/* Category Tabs */}
        <motion.div
                  className="flex items-center justify-start md:justify-center gap-2 mb-10 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
        >
                  <div className="flex gap-2 p-1.5 bg-gray-100/80 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl border border-transparent dark:border-gray-700 shadow-sm">
                      {skillCategories.map((category, index) => (
                          <CategoryTab
                              key={category.name}
                              category={category}
                              isActive={activeCategory === index}
                              onClick={() => setActiveCategory(index)}
                              index={index}
                          />
                      ))}
                  </div>
        </motion.div>

              {/* Skills Display */}
              <AnimatePresence mode="wait">
                  <motion.div
                      key={activeCategory}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                  >
                      {/* Category Header */}
                      <div className="flex items-center justify-between mb-6">
                          <div>
                              <h3 className="text-2xl md:text-3xl font-bold text-gray-800">
                                  {currentCategory.name}
                              </h3>
                              <p className="text-gray-500 text-sm mt-1">
                                  {currentCategory.skills.length} skills • {avgLevel}% avg proficiency
                              </p>
                          </div>
                          <div className="flex items-center gap-2">
                              {expertCount > 0 && (
                                  <motion.div
                                      className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium"
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      transition={{ delay: 0.2 }}
                                  >
                                      <Sparkles size={14} />
                                      {expertCount} Expert
                                  </motion.div>
                              )}
                              {/* View Mode Toggle */}
                              <div className="flex items-center bg-gray-100/80 dark:bg-white/[0.08] backdrop-blur-sm rounded-xl p-1 gap-1 border border-transparent dark:border-white/[0.1]">
                                  <button
                                      onClick={() => setViewMode('cards')}
                                      className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'cards' ? 'bg-white dark:bg-white/[0.15] shadow-sm text-primary-600 dark:text-primary-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                      aria-label="Card view"
                                  >
                                      <LayoutGrid size={16} />
                                  </button>
                                  <button
                                      onClick={() => setViewMode('chart')}
                                      className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'chart' ? 'bg-white dark:bg-white/[0.15] shadow-sm text-primary-600 dark:text-primary-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                      aria-label="Chart view"
                                  >
                                      <Radar size={16} />
                                  </button>
                              </div>
                          </div>
                      </div>

                      {viewMode === 'cards' ? (
                          <>
                              {/* Hero Skills (Top 3) */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                  {heroSkills.map((skill, index) => (
                                      <HeroSkillCard
                                          key={skill.name}
                                          skill={skill}
                                          index={index}
                                          categoryGradient={getCategoryGradient(currentCategory.name)}
                                      />
                                  ))}
                              </div>

                              {/* Other Skills Grid */}
                              {otherSkills.length > 0 && (
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                      {otherSkills.map((skill, index) => (
                                          <SkillCard key={skill.name} skill={skill} index={index} />
                                      ))}
                                  </div>
                              )}
                          </>
                      ) : (
                          <motion.div
                              className="flex justify-center py-6"
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.4 }}
                          >
                              <SkillRadarChart
                                  skills={sortedSkills.slice(0, 8)}
                                  size={Math.min(420, typeof window !== 'undefined' ? window.innerWidth - 80 : 420)}
                              />
                          </motion.div>
                      )}
                  </motion.div>
              </AnimatePresence>

              {/* CTA Section */}
        <motion.div
                  className="mt-16 md:mt-24"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 30 }}
                  transition={{ delay: 0.5 }}
        >
                  <div className="relative overflow-hidden rounded-3xl">
                      {/* Animated gradient background */}
                      <div className="absolute inset-0 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 bg-[length:200%_100%] animate-[gradient-shift_8s_ease_infinite]" />

                      {/* Glass overlay */}
                      <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />

                      {/* Decorative circles */}
                      <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />
                      <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />

                      <div className="relative z-10 px-8 py-12 md:px-12 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
                          <div className="text-center md:text-left">
                              <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                                  <ThanosText
                                      normalText="Let's Build Something Amazing"
                                      funText="Ready to Make Magic? ✨"
                                      isFunMode={isMusicPlaying}
                                  />
                              </h3>
                              <p className="text-white/80 max-w-lg text-sm md:text-base">
                                  <ThanosText
                                      normalText="Looking for a data analyst who can turn insights into impact? Let's talk."
                                      funText="I've got the skills, you've got the problems — sounds like a match made in data heaven! 💫"
                                      isFunMode={isMusicPlaying}
                                  />
                              </p>
                          </div>

                          <motion.a
                              onClick={(e) => {
                                  e.preventDefault();
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  fireConfetti((rect.left + rect.width / 2) / window.innerWidth, (rect.top + rect.height / 2) / window.innerHeight);
                                  scrollToSection('contact');
                              }}
                              href="#contact"
                              className="group flex items-center gap-3 px-8 py-4 bg-[#ffffff] text-primary-600 rounded-full font-bold shadow-2xl hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.95 }}
                          >
                              <span>Let's Connect</span>
                              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                          </motion.a>
                      </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Skills;
