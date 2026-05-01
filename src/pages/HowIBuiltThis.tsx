import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Code2, Database, Palette, Shield, Zap, Smartphone, BarChart3, Music, Settings, Globe, Layers, Monitor, Terminal, Cpu, Lock, Workflow, CheckCircle2, GitBranch, Eye, Wand2 } from 'lucide-react';

const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const DECISIONS = [
  {
    icon: Code2,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    borderHover: 'hover:border-blue-400 dark:hover:border-blue-500/30',
    title: 'React + TypeScript',
    description: 'Type safety across all 40+ components. IntelliSense for complex state management, and compile-time error catching that saves hours of debugging.',
    tradeoff: 'Verbose type definitions, but the safety net pays off at scale.',
  },
  {
    icon: Database,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    borderHover: 'hover:border-emerald-400 dark:hover:border-emerald-500/30',
    title: 'Supabase as CMS',
    description: 'Real-time content management without a separate backend. Auth, database, storage, and edge functions — all in one platform.',
    tradeoff: 'Vendor lock-in risk, but the developer velocity gain was worth it.',
  },
  {
    icon: Zap,
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
    borderHover: 'hover:border-yellow-400 dark:hover:border-yellow-500/30',
    title: 'Framer Motion & GSAP',
    description: 'Physics-based animations that feel alive. AnimatePresence for smooth page transitions, combined with GSAP for high-performance scroll-triggered parallax effects.',
    tradeoff: 'Bundle size impact, mitigated by lazy loading non-critical components and deferring GSAP initialization.',
  },
  {
    icon: Palette,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    borderHover: 'hover:border-purple-400 dark:hover:border-purple-500/30',
    title: 'Dynamic Theme Engine',
    description: '15+ customizable properties: colors, fonts, spacing, glassmorphism. All configurable from the admin panel with live preview.',
    tradeoff: 'Complex CSS variable management, but delivers a unique personalization experience.',
  },
  {
    icon: Eye,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    borderHover: 'hover:border-orange-400 dark:hover:border-orange-500/30',
    title: 'Recruiter Narrative Layer',
    description: 'A hidden easter-egg (triple-click logo) unlocks a minimal "Recruiter Mode" overlaying structured case studies (Problem → Data → Impact) onto synced live projects.',
    tradeoff: 'Added hidden state complexity, but creates a tailored, high-signal experience for hiring managers.',
  },
  {
    icon: Wand2,
    color: 'text-indigo-500',
    bg: 'bg-indigo-500/10',
    borderHover: 'hover:border-indigo-400 dark:hover:border-indigo-500/30',
    title: 'Thanos Snap Easter Egg',
    description: 'A hidden, highly complex React interaction triggered by turning on the music. It utilizes HTML5 Canvas to instantly dissolve UI elements into thousands of physics-based dust particles.',
    tradeoff: 'Purely cosmetic and highly resource-intensive, but adds an unforgettable "wow" factor.',
  },
];

const FEATURES = [
  { icon: Settings, label: 'Admin CMS', description: '12+ management pages' },
  { icon: Palette, label: 'Theme System', description: '15+ customizable props' },
  { icon: Music, label: 'Music Mode', description: 'Audio-reactive UI' },
  { icon: Wand2, label: 'Thanos Snap', description: 'Canvas particle physics' },
  { icon: Eye, label: 'Recruiter Mode', description: 'Hidden easter egg layer' },
  { icon: Monitor, label: 'Responsive', description: '3 device tiers' },
  { icon: Layers, label: 'Animations', description: 'Framer Motion + GSAP' },
  { icon: Shield, label: 'Auth System', description: 'Supabase auth' },
];

const TECH_STACK = [
  { category: 'Frontend Architecture', items: ['React 18', 'TypeScript', 'Tailwind CSS', 'Vite', 'React Router v7'] },
  { category: 'Animation & UI', items: ['Framer Motion', 'GSAP', 'HTML5 Canvas', 'Canvas Confetti', 'Lenis Scroll'] },
  { category: 'Backend & Data', items: ['Supabase (PostgreSQL)', 'Supabase Auth', 'Edge Functions', 'REST API'] },
  { category: 'DevOps & Analytics', items: ['Vercel', 'Google Analytics 4', 'SEO JSON-LD', 'Resume Tracking'] },
];

const LESSONS = [
  { num: '01', title: 'Premature optimization is real.', body: "I spent too long optimizing animations before validating content. Now I prototype content first, then polish." },
  { num: '02', title: 'Admin panels are underrated.', body: "Building a CMS saved me hundreds of code deploys for content changes. The upfront investment paid for itself in week one." },
  { num: '03', title: 'Device-tier optimization matters.', body: "Not every visitor has a MacBook Pro. Detecting device capabilities and gracefully degrading animations ensured smooth performance for everyone." },
  { num: '04', title: 'The portfolio IS the proof.', body: "Every engineering decision in this portfolio — from the theme engine to the analytics pipeline — demonstrates exactly the kind of thinking I'd bring to a product team." },
];

const HowIBuiltThis: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] selection:bg-primary-500/30">
      {/* ─── Hero Section ────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-white/5">
        <div className="absolute inset-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary-500/[0.05] blur-[120px]" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/[0.05] blur-[120px]" />
          {/* Blueprint Grid pattern */}
          <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04]"
            style={{ backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)', backgroundSize: '40px 40px' }}
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-32 md:pb-28">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 mb-10 bg-white dark:bg-white/[0.03] backdrop-blur-md rounded-full text-gray-600 dark:text-gray-400 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-white/[0.08] hover:text-gray-900 dark:hover:text-white transition-all border border-gray-200 dark:border-white/10 uppercase tracking-wider"
            >
              <ArrowLeft size={14} />
              Back to Portfolio
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-primary-500" />
              <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Terminal size={12} />
                Engineering Case Study
              </span>
            </div>
            <h1 className="text-4xl md:text-7xl font-serif font-bold text-gray-900 dark:text-white mb-6 leading-[1.05] tracking-tight">
              How I Built<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600 dark:from-primary-400 dark:to-purple-400">
                This Portfolio
              </span>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm md:text-lg max-w-2xl leading-relaxed">
              This portfolio isn't just a showcase — it's an engineering product. Discover the architecture, the tradeoffs, and the decisions behind every pixel.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ─── Main Content ────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-24">

          {/* Architecture Diagram */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Workflow size={14} className="text-emerald-500" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">Architecture Overview</h2>
            </div>
            
            <div className="relative rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-8 md:p-12 shadow-sm overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
              
              <div className="grid md:grid-cols-3 gap-8 relative z-10">
                {/* Node 1 */}
                <div className="relative group">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-5 border border-blue-100 dark:border-blue-500/20 group-hover:scale-110 transition-transform">
                    <Monitor size={20} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 text-lg">Frontend</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">React + TypeScript SPA built with Vite. Manages 40+ dynamic components with complex state.</p>
                  <ul className="space-y-2">
                    {['Framer Motion', 'Tailwind CSS', 'Zustand / Context'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                        <CheckCircle2 size={12} className="text-blue-500" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Connection Line (Desktop) */}
                <div className="hidden md:flex items-center justify-center pt-6">
                  <div className="w-full flex items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <div className="flex-1 h-px bg-gradient-to-r from-blue-500 to-emerald-500 relative">
                      <motion.div 
                        className="absolute top-1/2 left-0 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                        style={{ y: '-50%' }}
                        animate={{ left: ['0%', '100%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      />
                    </div>
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                </div>

                {/* Node 2 */}
                <div className="relative group">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-5 border border-emerald-100 dark:border-emerald-500/20 group-hover:scale-110 transition-transform">
                    <Database size={20} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 text-lg">Backend (BaaS)</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">Supabase handles PostgreSQL, Auth, and Storage. Acts as a real-time headless CMS.</p>
                  <ul className="space-y-2">
                    {['Row Level Security', 'RESTful API', 'JSONB Storage'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                        <CheckCircle2 size={12} className="text-emerald-500" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Key Engineering Decisions */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                <GitBranch size={14} className="text-primary-500" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">Key Decisions</h2>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {DECISIONS.map((d, i) => {
                const Icon = d.icon;
                return (
                  <motion.div
                    key={i}
                    variants={cardVariants}
                    className={`group relative flex flex-col rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] overflow-hidden ${d.borderHover} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:hover:shadow-black/50`}
                  >
                    <div className="p-6 flex-1">
                      <div className={`w-10 h-10 rounded-xl ${d.bg} flex items-center justify-center mb-4`}>
                        <Icon size={18} className={d.color} />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-base">{d.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{d.description}</p>
                    </div>
                    {/* Tradeoff callout */}
                    <div className="px-6 py-4 bg-gray-50 dark:bg-black/20 border-t border-gray-100 dark:border-white/5 mt-auto">
                      <p className="text-xs text-gray-500 dark:text-gray-500 font-medium flex items-start gap-2">
                        <span className="shrink-0 mt-0.5">⚖️</span>
                        {d.tradeoff}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          {/* Feature Showcase Grid */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Zap size={14} className="text-amber-500" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">Feature Matrix</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {FEATURES.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={i}
                    className="flex flex-col items-center justify-center p-6 rounded-2xl border border-gray-200 dark:border-white/5 bg-white dark:bg-white/[0.01] hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-3">
                      <Icon size={18} className="text-gray-700 dark:text-gray-300" />
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white mb-1 text-center">{f.label}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider text-center">{f.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          {/* Full Tech Stack */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Layers size={14} className="text-purple-500" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">The Stack</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-5">
              {TECH_STACK.map((group, i) => (
                <div key={i} className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.15em] mb-4">{group.category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item, j) => (
                      <span 
                        key={j} 
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-white/5 hover:border-primary-300 dark:hover:border-primary-500/30 transition-colors cursor-default"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Lessons Learned */}
          <motion.section variants={sectionVariants}>
             <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Shield size={14} className="text-orange-500" />
              </div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">Post-Mortem</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-5">
              {LESSONS.map((lesson, i) => (
                <motion.div
                  key={i}
                  className="rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-white/[0.03] dark:to-transparent border border-gray-200 dark:border-white/10 p-6 shadow-sm"
                  whileHover={{ y: -2 }}
                >
                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="text-xs font-bold text-primary-500 dark:text-primary-400 uppercase tracking-widest">{lesson.num}</span>
                    <h3 className="font-bold text-gray-900 dark:text-white text-base">{lesson.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed pl-7">{lesson.body}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Footer Back link */}
          <motion.div variants={sectionVariants} className="text-center pt-10 pb-20 border-t border-gray-200 dark:border-white/10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-bold text-sm hover:scale-105 transition-transform"
            >
              <ArrowLeft size={16} />
              Return to Portfolio
            </Link>
          </motion.div>
          
        </motion.div>
      </div>
    </div>
  );
};

export default HowIBuiltThis;
