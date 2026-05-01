import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Github, Linkedin, Mail, ExternalLink, Zap, Download, ArrowRight, Briefcase, ChevronRight, ChevronDown, Sparkles, BarChart3, Code2, Target, Database, Brain, Lightbulb, TrendingUp, FlaskConical } from 'lucide-react';
import { useRecruiterMode } from './RecruiterModeContext';
import { getVisibleProjects } from '../lib/projectStorage';
import { getRecruiterNarratives, RecruiterProjectNarrative } from '../lib/recruiterStorage';
import { Project } from '../types';

const ICON_MAP: Record<string, React.FC<any>> = {
  FileText, Github, Linkedin, Mail, ExternalLink, Download, Briefcase,
};

const NARRATIVE_STEPS = [
  { key: 'problem', label: 'Problem', icon: Target, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-500/10', border: 'border-red-200 dark:border-red-500/20' },
  { key: 'data', label: 'Data', icon: Database, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10', border: 'border-blue-200 dark:border-blue-500/20' },
  { key: 'method', label: 'Method', icon: FlaskConical, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-200 dark:border-purple-500/20' },
  { key: 'insight', label: 'Insight', icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/20' },
  { key: 'businessImpact', label: 'Impact', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/20' },
] as const;

const availabilityColor = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes('immediately') || s.includes('available')) return { bg: 'bg-emerald-500/15 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' };
  if (s.includes('open') || s.includes('offer')) return { bg: 'bg-amber-500/15 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' };
  return { bg: 'bg-red-500/15 dark:bg-red-500/10', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' };
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const RecruiterSnapshot: React.FC = () => {
  const { settings } = useRecruiterMode();
  const avail = availabilityColor(settings.availability);
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [narratives, setNarratives] = useState<RecruiterProjectNarrative[]>([]);
  const [expandedProject, setExpandedProject] = useState<number | null>(null);
  
  useEffect(() => {
    const fetchData = async () => {
      const [projectData, narrativeData] = await Promise.all([
        getVisibleProjects(),
        getRecruiterNarratives()
      ]);
      setProjects(projectData);
      setNarratives(narrativeData);
    };
    fetchData();
  }, []);

  const getNarrative = (projectId: number) => narratives.find(n => n.projectId === projectId);
  const hasNarrative = (n: RecruiterProjectNarrative | undefined) => n && (n.problem || n.data || n.method || n.insight || n.businessImpact);

  return (
    <motion.div
      className="min-h-screen relative overflow-hidden"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Premium background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50/50 dark:from-gray-950 dark:via-[#0a0a0f] dark:to-gray-950" />
        <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)', backgroundSize: '32px 32px' }}
        />
        <div className="absolute top-[-300px] right-[-200px] w-[700px] h-[700px] rounded-full bg-primary-200/15 dark:bg-primary-500/[0.04] blur-[100px]" />
        <div className="absolute bottom-[-200px] left-[-150px] w-[500px] h-[500px] rounded-full bg-purple-200/10 dark:bg-purple-500/[0.03] blur-[100px]" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24">

        {/* ─── Header Strip ────────────────────────────────── */}
        <motion.div variants={itemVariants} className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-gray-900 dark:text-white tracking-tight leading-[1.1]">
              Priyangshu Dutta
            </h1>
            <motion.span
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${avail.bg} ${avail.text} w-fit shrink-0`}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className={`w-2 h-2 rounded-full ${avail.dot} animate-pulse`} />
              {settings.availability}
            </motion.span>
          </div>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-6 h-6 rounded-md bg-primary-500/10 flex items-center justify-center">
              <Target size={12} className="text-primary-500" />
            </div>
            <span className="text-base sm:text-lg font-semibold text-primary-600 dark:text-primary-400">{settings.targetRole}</span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg max-w-2xl leading-relaxed">
            {settings.highlightText}
          </p>
        </motion.div>

        {/* ─── Key Metrics ─────────────────────────────────── */}
        <motion.div variants={itemVariants} className="mb-12">
          <h2 className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <BarChart3 size={10} />
            At a Glance
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {settings.metrics.map((metric, i) => (
              <motion.div
                key={i}
                className="relative overflow-hidden rounded-2xl border border-gray-200/50 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] p-5 group hover:border-primary-300/60 dark:hover:border-primary-500/20 transition-all duration-500"
                whileHover={{ y: -3, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <p className="text-3xl md:text-4xl font-bold font-serif text-gray-900 dark:text-white mb-1">{metric.value}</p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-widest">{metric.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ─── Strongest Tools ──────────────────────────────── */}
        <motion.div variants={itemVariants} className="mb-12">
          <h2 className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <Code2 size={10} />
            Core Toolkit
          </h2>
          <div className="flex flex-wrap gap-2">
            {settings.tools.map((tool, i) => (
              <motion.span
                key={i}
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-gray-50 dark:bg-white/[0.03] text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-white/[0.05] hover:border-primary-300/60 dark:hover:border-primary-500/20 hover:bg-primary-50/50 dark:hover:bg-primary-500/[0.05] transition-all duration-300 cursor-default"
                whileHover={{ scale: 1.06, y: -2 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <span className="text-lg leading-none">{tool.icon}</span>
                {tool.name}
              </motion.span>
            ))}
          </div>
        </motion.div>

        {/* ─── Featured Work with Narratives ──────────────── */}
        <motion.div variants={itemVariants} className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.2em] flex items-center gap-2">
              <Sparkles size={10} />
              Projects & Case Studies
            </h2>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest">{projects.length} Total</span>
          </div>
          
          <div className="space-y-4">
            {projects.map((project) => {
              const narrative = getNarrative(project.id);
              const showNarrative = hasNarrative(narrative);
              const isExpanded = expandedProject === project.id;

              return (
                <motion.div
                  key={project.id}
                  layout
                  className="group relative rounded-2xl border border-gray-200/50 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] overflow-hidden hover:border-primary-300/60 dark:hover:border-primary-500/20 hover:shadow-xl hover:shadow-primary-500/[0.04] transition-all duration-500"
                >
                  {/* Top gradient line */}
                  <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-primary-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Main project row */}
                  <div 
                    className={`p-6 ${showNarrative ? 'cursor-pointer' : ''}`}
                    onClick={() => showNarrative && setExpandedProject(isExpanded ? null : project.id)}
                  >
                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          {project.impact && (
                            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-primary-500/8 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-200/30 dark:border-primary-500/10">
                              <Zap size={9} />
                              {project.impact}
                            </div>
                          )}
                          {project.featured && (
                            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Featured</span>
                          )}
                          {showNarrative && (
                            <span className="text-[10px] font-bold text-purple-500 dark:text-purple-400 uppercase tracking-widest flex items-center gap-1">
                              <Brain size={9} />
                              Case Narrative
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-lg font-bold text-gray-900 dark:text-white mb-1.5 leading-snug">{project.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{project.description}</p>
                        
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {project.tags.slice(0, 6).map((tag, j) => (
                            <span key={j} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 dark:bg-white/[0.04] text-gray-600 dark:text-gray-400 border border-gray-200/50 dark:border-white/5">{tag}</span>
                          ))}
                          {project.tags.length > 6 && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-50 dark:bg-transparent text-gray-400">+{project.tags.length - 6}</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Right-side actions */}
                      <div className="flex md:flex-col gap-2 shrink-0">
                        {project.link && (
                          <a href={project.link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary-500 text-white hover:bg-primary-600 shadow-sm shadow-primary-500/20 transition-all duration-300">
                            <ExternalLink size={11} /> Demo
                          </a>
                        )}
                        {project.github && (
                          <a href={project.github} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 dark:bg-white/[0.06] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/[0.1] transition-all duration-300">
                            <Github size={11} /> Code
                          </a>
                        )}
                        {showNarrative && (
                          <button onClick={e => { e.stopPropagation(); setExpandedProject(isExpanded ? null : project.id); }}
                            className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 hover:bg-purple-100 dark:hover:bg-purple-500/20 transition-all uppercase tracking-wider">
                            <ChevronDown size={12} className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                            Story
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ─── Expandable Narrative ──────────────── */}
                  <AnimatePresence>
                    {isExpanded && narrative && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6">
                          <div className="border-t border-gray-100 dark:border-white/5 pt-5">
                            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                              <Brain size={10} />
                              Thinking Process
                            </p>
                            <div className="relative">
                              {/* Vertical connector line */}
                              <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gradient-to-b from-red-300 via-purple-300 to-emerald-300 dark:from-red-500/30 dark:via-purple-500/30 dark:to-emerald-500/30" />
                              
                              <div className="space-y-4">
                                {NARRATIVE_STEPS.map((step) => {
                                  const value = narrative[step.key as keyof RecruiterProjectNarrative] as string;
                                  if (!value) return null;
                                  const StepIcon = step.icon;
                                  return (
                                    <motion.div
                                      key={step.key}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: NARRATIVE_STEPS.indexOf(step) * 0.08 }}
                                      className="flex gap-3 relative"
                                    >
                                      <div className={`w-8 h-8 rounded-lg ${step.bg} border ${step.border} flex items-center justify-center shrink-0 z-10`}>
                                        <StepIcon size={14} className={step.color} />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className={`text-[10px] font-bold uppercase tracking-widest ${step.color} mb-1`}>{step.label}</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{value}</p>
                                      </div>
                                    </motion.div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ─── Quick Links ─────────────────────────────────── */}
        <motion.div variants={itemVariants}>
          <h2 className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <ArrowRight size={10} />
            Quick Access
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {settings.quickLinks.filter(l => l.url).map((link, i) => {
              const IconComp = ICON_MAP[link.icon] || ExternalLink;
              const isResume = link.label.toLowerCase() === 'resume';
              return (
                <motion.a
                  key={i}
                  href={link.url}
                  target={isResume ? '_blank' : link.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 p-4 rounded-2xl border border-gray-200/50 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] hover:border-primary-300/60 dark:hover:border-primary-500/20 hover:bg-primary-50/30 dark:hover:bg-primary-500/[0.03] transition-all duration-500"
                  whileHover={{ x: 4 }}
                >
                  <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-white/[0.05] flex items-center justify-center text-gray-500 dark:text-gray-400 group-hover:bg-primary-500 group-hover:text-white transition-all duration-300">
                    <IconComp size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{link.label}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-600 truncate">{link.url.replace(/^(mailto:|https?:\/\/(www\.)?)/, '').slice(0, 30)}</p>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 dark:text-gray-700 group-hover:text-primary-500 transition-colors shrink-0" />
                </motion.a>
              );
            })}
          </div>
        </motion.div>

        {/* ─── Footer note ─────────────────────────────────── */}
        <motion.div
          variants={itemVariants}
          className="flex items-center justify-center gap-2 mt-16 text-[10px] text-gray-400 dark:text-gray-600 font-medium uppercase tracking-widest"
        >
          <Zap size={10} />
          Recruiter Snapshot • Tap logo 3× on mobile or click the button to toggle
        </motion.div>
      </div>
    </motion.div>
  );
};

export default RecruiterSnapshot;
