import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Github, AlertTriangle, ChevronRight, Database, Lightbulb, Target, Rocket, Code2, BarChart3 } from 'lucide-react';
import { caseStudies } from '../data/caseStudies';

const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const CaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const study = caseStudies.find(s => s.slug === slug);

  if (!study) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 dark:bg-gray-950">
        <AlertTriangle size={48} className="text-amber-500" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Case study not found</h1>
        <Link to="/" className="text-primary-500 hover:underline font-medium">← Back to Portfolio</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* ─── Hero Banner ────────────────────────────────────── */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <img src={study.heroImage} alt={study.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />

        {/* Back button */}
        <Link
          to="/"
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-medium hover:bg-white/20 transition-all border border-white/20"
        >
          <ArrowLeft size={16} />
          Back to Portfolio
        </Link>

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/20 backdrop-blur-sm text-primary-300 text-xs font-bold uppercase tracking-wider mb-4 border border-primary-500/30">
              <BarChart3 size={12} />
              Case Study
            </span>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-3 max-w-3xl leading-tight">{study.title}</h1>
            <p className="text-gray-300 text-base md:text-lg max-w-2xl">{study.subtitle}</p>
          </motion.div>
        </div>
      </div>

      {/* ─── Content ────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="space-y-16">

          {/* Problem Statement */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <Target size={20} className="text-red-500" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">The Problem</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-base md:text-lg">{study.problem}</p>
          </motion.section>

          {/* The Data */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Database size={20} className="text-blue-500" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">The Data</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{study.dataDescription}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {study.dataHighlights.map((h, i) => (
                <div key={i} className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/50 dark:bg-white/[0.02] p-4 text-center">
                  <p className="text-xl md:text-2xl font-bold font-serif text-primary-600 dark:text-primary-400 mb-1">{h.value}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">{h.label}</p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Method / Approach */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Code2 size={20} className="text-purple-500" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Method & Approach</h2>
            </div>
            <div className="space-y-3">
              {study.method.map((step, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="mt-1 w-6 h-6 rounded-full bg-primary-500/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary-600">{i + 1}</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Key Insights */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Lightbulb size={20} className="text-amber-500" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Key Insights</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {study.insights.map((insight, i) => (
                <motion.div
                  key={i}
                  className="group rounded-xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.02] p-5 hover:border-primary-300 dark:hover:border-primary-500/30 hover:shadow-lg transition-all duration-300"
                  whileHover={{ y: -3 }}
                >
                  {insight.metric && (
                    <span className="inline-block text-2xl font-bold font-serif bg-gradient-to-r from-primary-500 to-purple-600 bg-clip-text text-transparent mb-2">{insight.metric}</span>
                  )}
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">{insight.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{insight.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Business Impact */}
          <motion.section variants={sectionVariants}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Rocket size={20} className="text-emerald-500" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Business Impact</h2>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-950/30 dark:to-purple-950/20 border border-primary-200/50 dark:border-primary-500/10 p-6 md:p-8">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-base md:text-lg">{study.businessImpact}</p>
            </div>
          </motion.section>

          {/* Tech Stack */}
          <motion.section variants={sectionVariants}>
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">Tech Stack</h2>
            <div className="flex flex-wrap gap-2">
              {study.techStack.map((tech, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 dark:bg-white/[0.06] text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-white/[0.06]">
                  {tech}
                </span>
              ))}
            </div>
          </motion.section>

          {/* CTA Links */}
          <motion.section variants={sectionVariants}>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={study.demoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary-500 text-white font-semibold hover:bg-primary-600 shadow-lg shadow-primary-500/25 transition-all"
              >
                <ExternalLink size={18} />
                View Live Demo
              </a>
              <a
                href={study.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gray-900 dark:bg-white/10 text-white font-semibold hover:bg-gray-800 dark:hover:bg-white/15 transition-all"
              >
                <Github size={18} />
                View Source Code
              </a>
            </div>
          </motion.section>

          {/* Back link */}
          <motion.div variants={sectionVariants} className="text-center pt-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-primary-500 hover:text-primary-600 font-medium transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Portfolio
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default CaseStudyPage;
