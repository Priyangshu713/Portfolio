import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ExternalLink, Github, Zap, Star, ChevronLeft, ChevronRight, Flame, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Project } from '../types';
import { getVisibleProjects } from '../lib/projectStorage';
import { projects as fallbackProjects } from '../data/projects';
import ThanosText from './ThanosText';
import ScrollSqueeze from './ScrollSqueeze';

interface ProjectsProps {
  isMusicPlaying?: boolean;
}

const areProjectsEqual = (a: Project[], b: Project[]) => {
  if (a.length !== b.length) return false;
  const sortById = (x: Project, y: Project) => x.id - y.id;
  const sortedA = [...a].sort(sortById);
  const sortedB = [...b].sort(sortById);
  
  return sortedA.every((projA, idx) => {
    const projB = sortedB[idx];
    return projB &&
      projA.id === projB.id &&
      projA.title === projB.title &&
      projA.description === projB.description &&
      projA.image === projB.image &&
      projA.link === projB.link &&
      projA.github === projB.github &&
      projA.impact === projB.impact &&
      projA.featured === projB.featured &&
      projA.caseStudySlug === projB.caseStudySlug &&
      projA.badge === projB.badge;
  });
};

const Projects: React.FC<ProjectsProps> = ({ isMusicPlaying = false }) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [titleRef, titleInView] = useInView({
    triggerOnce: true,
    threshold: 0.5,
  });

  const [hasAnimated, setHasAnimated] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (inView) {
      const timer = setTimeout(() => {
        setHasAnimated(true);
      }, 1000); // 1 second covers the stagger child entrance animations
      return () => clearTimeout(timer);
    }
  }, [inView, refreshKey]);

  const [activeProject, setActiveProject] = useState<number | null>(null);
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);

  // Load projects from storage
  const loadProjects = async () => {
    const data = await getVisibleProjects();
    if (data && data.length > 0) {
      setProjects(prev => {
        if (areProjectsEqual(prev, data)) {
          return prev;
        }
        return data;
      });
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Listen to global app-refresh event to hot-reload database data and replay transitions
  useEffect(() => {
    const handleRefresh = async () => {
      setHasAnimated(false);
      await loadProjects();
      setFrontIndex(0);
      setRefreshKey(prev => prev + 1);
    };
    window.addEventListener('app-refresh', handleRefresh);
    return () => window.removeEventListener('app-refresh', handleRefresh);
  }, []);

  // Bubble "Featured" projects strictly to the top.
  // We return '0' for non-featured equivalents to stably preserve 
  // the database's custom displayOrder sequence.
  const sortedProjects = [...projects].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0; // Retain DB order
  });

  // Track current front card index
  const [frontIndex, setFrontIndex] = useState(0);

  // Scroll-based fade-in animations are handled globally by useScrollAnimations hook in HomePage

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 20 },
    },
  };

  // Navigate cards
  const goToNext = () => {
    setFrontIndex((prev) => (prev + 1) % sortedProjects.length);
  };

  const goToPrev = () => {
    setFrontIndex((prev) => (prev - 1 + sortedProjects.length) % sortedProjects.length);
  };

  const bringToFront = (idx: number) => {
    setFrontIndex(idx);
  };

  // Get card position in a fan spread - like holding cards in hand
  const getCardStyle = (idx: number) => {
    const totalCards = sortedProjects.length;

    // Calculate position relative to front (-2, -1, 0, 1, 2...)
    let relativePos = idx - frontIndex;

    // Wrap around for circular arrangement
    if (relativePos > totalCards / 2) relativePos -= totalCards;
    if (relativePos < -totalCards / 2) relativePos += totalCards;

    // Front card - prominent with shadow
    if (relativePos === 0) {
      return {
        zIndex: 20,
        scale: 1.02, // Slightly larger for prominence
        x: 0,
        y: -5, // Lifted up slightly
        rotate: 0,
        opacity: 1,
        filter: 'blur(0px)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      };
    }

    // Cards to the left (negative positions)
    if (relativePos < 0) {
      const absPos = Math.abs(relativePos);
      if (absPos > 2) {
        return {
          zIndex: 0, scale: 0.82, x: -180, y: 30, rotate: -30, opacity: 0,
          filter: 'blur(8px)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        };
      }
      return {
        zIndex: 10 - absPos,
        scale: 0.94 - absPos * 0.04,
        x: relativePos * 70, // Spread left
        y: absPos * 15,
        rotate: relativePos * 10, // More rotation
        opacity: 0.85 - absPos * 0.2,
        filter: `blur(${absPos * 2.5}px)`,
        boxShadow: `0 ${10 - absPos * 3}px ${20 - absPos * 5}px -5px rgba(0, 0, 0, ${0.15 - absPos * 0.03})`,
      };
    }

    // Cards to the right (positive positions)
    if (relativePos > 0) {
      if (relativePos > 2) {
        return {
          zIndex: 0, scale: 0.82, x: 180, y: 30, rotate: 30, opacity: 0,
          filter: 'blur(8px)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        };
      }
      return {
        zIndex: 10 - relativePos,
        scale: 0.94 - relativePos * 0.04,
        x: relativePos * 70, // Spread right
        y: relativePos * 15,
        rotate: relativePos * 10, // More rotation
        opacity: 0.85 - relativePos * 0.2,
        filter: `blur(${relativePos * 2.5}px)`,
        boxShadow: `0 ${10 - relativePos * 3}px ${20 - relativePos * 5}px -5px rgba(0, 0, 0, ${0.15 - relativePos * 0.03})`,
      };
    }

    return {
      zIndex: 0, scale: 0.85, x: 0, y: 0, rotate: 0, opacity: 0,
      filter: 'blur(8px)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    };
  };



  return (
    <section id="projects" className="section bg-gray-50 relative overflow-hidden py-12 md:py-24">
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-100 rounded-full translate-y-1/2 -translate-x-1/2 opacity-20 blur-3xl"></div>

      <motion.div
        key={refreshKey}
        ref={ref}
        variants={containerVariants}
        initial={hasAnimated ? "visible" : "hidden"}
        animate={inView ? "visible" : "hidden"}
        className="relative z-10 max-w-6xl mx-auto px-4"
      >
        <ScrollSqueeze>
          <motion.h2
            ref={titleRef}
            variants={itemVariants}
            className={`section-title text-3xl md:text-4xl ${titleInView ? 'animate-underline' : ''}`}
          >
            <ThanosText
              normalText="Proof, Not Promises"
              funText="Don't Take My Word For It... 👀"
              isFunMode={isMusicPlaying}
            />
          </motion.h2>

          <motion.p variants={itemVariants} className="text-gray-700 max-w-3xl mb-8 md:mb-12 text-sm md:text-base">
            <ThanosText
              normalText="Words are easy. RESULTS are hard. Here are REAL projects I've built — each solving a REAL problem. Click any to see the code, the approach, and the IMPACT created."
              funText="Alright, I've talked the talk — now let me SHOW you! 🚀 Click on any project below and see for yourself. These aren't just assignments — they're solutions that actually WORK. Your move, recruiter! 🎮"
              isFunMode={isMusicPlaying}
            />
          </motion.p>
        </ScrollSqueeze>

        {/* Card Stack Container */}
        <ScrollSqueeze>
          <motion.div variants={itemVariants} className="relative">
          {/* Card Stack - Mobile View */}
          <div className="md:hidden relative h-[520px] flex items-center justify-center">
            {/* Navigation Arrows */}
            {sortedProjects.length > 1 && (
              <>
                <motion.button
                  onClick={goToPrev}
                  className="absolute left-0 z-30 w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-xl flex items-center justify-center border border-gray-100"
                  whileHover={{ scale: 1.1, x: -2 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <ChevronLeft size={24} className="text-gray-700" />
                </motion.button>
                <motion.button
                  onClick={goToNext}
                  className="absolute right-0 z-30 w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-xl flex items-center justify-center border border-gray-100"
                  whileHover={{ scale: 1.1, x: 2 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <ChevronRight size={24} className="text-gray-700" />
                </motion.button>
              </>
            )}

            {/* Cards Stack */}
            <div className="relative w-full max-w-[320px] h-[480px]" style={{ perspective: '1200px' }}>
              <AnimatePresence mode="sync">
                {sortedProjects.map((project, idx) => {
                  const style = getCardStyle(idx);
                  const isFront = idx === frontIndex;

                  return (
                    <motion.div
                      key={project.id}
                      className={`absolute inset-0 overflow-hidden glass-card cursor-pointer ${project.featured && isFront
                        ? 'ring-2 ring-primary-400 ring-offset-2'
                        : ''
                        }`}
                      initial={false}
                      animate={{
                        zIndex: style.zIndex,
                        scale: style.scale,
                        x: style.x,
                        y: style.y,
                        opacity: style.opacity,
                        rotate: style.rotate,
                        filter: style.filter,
                        boxShadow: style.boxShadow,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 120,
                        damping: 18,
                        mass: 0.8,
                      }}
                      onClick={() => !isFront && bringToFront(idx)}
                      style={{
                        transformStyle: 'preserve-3d',
                        willChange: 'transform, opacity, filter, box-shadow',
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      {/* Badges Container */}
                      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap gap-1.5">
                        {project.featured && (
                          <div className="flex items-center gap-1 bg-gradient-to-r from-primary-500 to-primary-400 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-lg">
                            <Star size={10} fill="currentColor" />
                            Featured
                          </div>
                        )}
                        {project.impact && (
                          <div className="flex items-center gap-1 bg-gradient-to-r from-green-500 to-emerald-400 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-lg">
                            <Zap size={10} fill="currentColor" />
                            {project.impact}
                          </div>
                        )}
                        {project.badge && (
                          <div className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-lg animate-pulse">
                            <Flame size={10} fill="currentColor" />
                            {project.badge.replace(/[\u{1F525}\s]/gu, '')}
                          </div>
                        )}
                      </div>

                      {/* Card Image */}
                      <div className="relative h-44 overflow-hidden">
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700"
                          style={{ transform: isFront ? 'scale(1.05)' : 'scale(1)' }}
                        />
                      </div>

                      {/* Card Content */}
                      <div className="p-4">
                        <h3 className="font-serif text-lg font-bold mb-1">{project.title}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{project.description}</p>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {project.tags.slice(0, 3).map((tag, index) => (
                            <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 3 && (
                            <span className="text-xs text-gray-400">+{project.tags.length - 3}</span>
                          )}
                        </div>

                        {/* Metrics - compact */}
                        {project.metrics && project.metrics.length > 0 && (
                          <div className="flex gap-2 mb-3">
                            {project.metrics.slice(0, 2).map((metric, index) => (
                              <div key={index} className="flex items-center gap-1 bg-gray-50 rounded px-2 py-1">
                                <span className="text-sm font-bold text-primary-600">{metric.value}</span>
                                <span className="text-xs text-gray-500">{metric.label}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Action Buttons */}
                        {isFront && (
                          <div className="flex gap-2 mt-2">
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 flex items-center justify-center gap-1 bg-gradient-to-r from-primary-500 to-primary-400 text-white text-sm py-2 rounded-lg font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink size={14} />
                              Demo
                            </a>
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 flex items-center justify-center gap-1 bg-gray-100 text-gray-700 text-sm py-2 rounded-lg font-semibold shadow-md hover:bg-gray-200 transition-all"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Github size={14} />
                              Code
                            </a>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Enhanced Dots indicator */}
            {sortedProjects.length > 1 && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg z-20">
                {sortedProjects.map((_, idx) => (
                  <motion.button
                    key={idx}
                    className={`rounded-full transition-all duration-300 ${idx === frontIndex
                      ? 'w-6 h-2 bg-gradient-to-r from-primary-500 to-primary-400'
                      : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                      }`}
                    onClick={() => bringToFront(idx)}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Desktop Grid View */}
          <div className="hidden md:grid grid-cols-2 gap-8">
            {sortedProjects.slice(0, 5).map((project, idx) => (
              <motion.div
                key={project.id}
                className={`group relative overflow-hidden glass-card cursor-pointer ${idx === 0 ? 'md:col-span-2' : ''} ${project.featured
                  ? 'ring-2 ring-primary-400 shadow-xl shadow-primary-200/50 ring-offset-2'
                  : ''
                  }`}
                variants={itemVariants}
                whileHover={{ y: -10 }}
                style={{ transitionDelay: `${0.1 * idx}s` }}
                onClick={() => setActiveProject(project.id)}
              >
                {/* Badges Container - stacked vertically */}
                <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                  {/* Featured Badge */}
                  {project.featured && (
                    <div className="flex items-center gap-1 bg-gradient-to-r from-primary-500 to-primary-400 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      <Star size={12} fill="currentColor" />
                      Featured
                    </div>
                  )}

                  {/* Impact Badge */}
                  {project.impact && (
                    <div className="flex items-center gap-1 bg-gradient-to-r from-green-500 to-emerald-400 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      <Zap size={12} fill="currentColor" />
                      {project.impact}
                    </div>
                  )}

                  {/* Badge (HOT, NEW, etc.) */}
                  {project.badge && (
                    <div className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
                      <Flame size={12} fill="currentColor" />
                      {project.badge.replace(/[\u{1F525}\s]/gu, '')}
                    </div>
                  )}
                </div>

                <div className={`relative ${idx === 0 ? 'h-64 md:h-[400px]' : 'h-64'} overflow-hidden`}>
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <div>
                      <h3 className="text-white font-serif text-xl font-bold">{project.title}</h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {project.tags.map((tag, index) => (
                          <span key={index} className="text-xs bg-primary-500/70 backdrop-blur-sm text-white px-2 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    {/* Case Study Link */}
                    {project.caseStudySlug && (
                      <Link
                        to={`/case-study/${project.caseStudySlug}`}
                        className="inline-flex items-center gap-1.5 text-primary-500 hover:text-primary-600 font-medium mt-2 btn-dynamic"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <BookOpen size={16} />
                        <span>Deep Dive Case Study →</span>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="font-serif text-xl font-bold mb-2">{project.title}</h3>
                  <p className="text-gray-600 mb-4">{project.description}</p>

                  {/* Metrics Row */}
                  {project.metrics && project.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-4">
                      {project.metrics.map((metric, index) => (
                        <div key={index} className="flex flex-col items-center bg-gray-50 rounded-lg px-3 py-2 min-w-[60px]">
                          <span className="text-lg font-bold text-primary-600">{metric.value}</span>
                          <span className="text-xs text-gray-500">{metric.label}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex space-x-4 relative z-10">
                    <motion.a
                      href={project.link}
                      className="text-primary-500 hover:text-primary-600 flex items-center gap-1 font-medium btn-dynamic"
                      whileHover={{ x: 5 }}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={16} />
                      <span>Live Demo</span>
                    </motion.a>
                    <motion.a
                      href={project.github}
                      className="text-gray-700 hover:text-dark flex items-center gap-1 font-medium"
                      whileHover={{ x: 5 }}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Github size={16} />
                      <span>Source Code</span>
                    </motion.a>
                  </div>
                </div>

              </motion.div>
            ))}
          </div>
        </motion.div>
      </ScrollSqueeze>

        {/* Project Modal - same as before */}
        <AnimatePresence>
          {activeProject !== null && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveProject(null)}
            >
              <motion.div
                className="bg-white/90 backdrop-blur-md md:backdrop-blur-xl rounded-xl overflow-hidden max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                {projects.find(p => p.id === activeProject) && (
                  <>
                    <div className="relative h-80">
                      <img
                        src={projects.find(p => p.id === activeProject)?.image}
                        alt={projects.find(p => p.id === activeProject)?.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <button
                        className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center"
                        onClick={() => setActiveProject(null)}
                      >
                        <span className="text-2xl">&times;</span>
                      </button>
                    </div>
                    <div className="p-8">
                      <h3 className="font-serif text-2xl font-bold mb-2">
                        {projects.find(p => p.id === activeProject)?.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {projects.find(p => p.id === activeProject)?.tags.map((tag, index) => (
                          <span key={index} className="text-sm bg-primary-100/80 backdrop-blur-sm text-primary-500 px-3 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="text-gray-700 mb-6">
                        {projects.find(p => p.id === activeProject)?.description}
                      </p>
                      <div className="flex flex-col gap-3">
                        <div className="flex space-x-4">
                          <a
                            href={projects.find(p => p.id === activeProject)?.link}
                            className="btn btn-primary"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Live Demo
                          </a>
                          <a
                            href={projects.find(p => p.id === activeProject)?.github}
                            className="btn btn-outline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Source Code
                          </a>
                        </div>
                        {/* Case Study Link */}
                        {projects.find(p => p.id === activeProject)?.caseStudySlug && (
                          <Link
                            to={`/case-study/${projects.find(p => p.id === activeProject)?.caseStudySlug}`}
                            className="flex items-center justify-center gap-1 w-full py-2 rounded-lg text-sm font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-all"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <BookOpen size={16} />
                            View Full Case Study →
                          </Link>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};

export default Projects;
