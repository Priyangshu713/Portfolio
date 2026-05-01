import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { BarChart3, TrendingUp, TrendingDown, Minus, Filter, Sparkles, ExternalLink, Layers, X, Activity, Lock } from 'lucide-react';
import ThanosText from './ThanosText';
import { getInsightLabConfig, getInsightLabData, InsightLabConfig, InsightLabDataRow, DEFAULT_LAB_CONFIG, DEFAULT_LAB_DATA, detectSchema, DetectedColumn } from '../lib/insightLabStorage';

interface InsightLabProps {
  isMusicPlaying?: boolean;
}

const COLORS = {
  primary: '#6366f1',
  purple: '#8b5cf6',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  sky: '#0ea5e9',
  orange: '#f97316',
  teal: '#14b8a6',
};

const COLOR_PALETTE = [COLORS.primary, COLORS.purple, COLORS.emerald, COLORS.amber, COLORS.rose, COLORS.sky, COLORS.teal, COLORS.orange];

const InsightLab: React.FC<InsightLabProps> = ({ isMusicPlaying = false }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [titleRef, titleInView] = useInView({ triggerOnce: true, threshold: 0.5 });
  
  const [config, setConfig] = useState<InsightLabConfig>(DEFAULT_LAB_CONFIG);
  const [rawData, setRawData] = useState<InsightLabDataRow[]>(DEFAULT_LAB_DATA);
  const [loading, setLoading] = useState(true);

  // activeFilters: { 'region': ['West', 'East'], 'segment': ['Consumer'] }
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const load = async () => {
      const [cfg, data] = await Promise.all([getInsightLabConfig(), getInsightLabData()]);
      setConfig(cfg);
      setRawData(data);
      setLoading(false);
    };
    load();
  }, []);

  // ─── Schema Detection ─────────────────────────────────────────────
  const schema = useMemo(() => detectSchema(rawData, config), [rawData, config]);
  const stringColumns = useMemo(() => schema.filter(c => c.type === 'string'), [schema]);
  const numberColumns = useMemo(() => schema.filter(c => c.type === 'number'), [schema]);

  const handleFilterClick = (groupType: string, filterKey: string) => {
    setActiveFilters(prev => {
      const currentGroup = prev[groupType] || [];
      const isSelected = currentGroup.includes(filterKey);
      
      const newGroup = isSelected 
        ? currentGroup.filter(k => k !== filterKey)
        : [...currentGroup, filterKey];
        
      const newState = { ...prev, [groupType]: newGroup };
      if (newGroup.length === 0) delete newState[groupType];
      
      return newState;
    });
  };

  const clearFilters = () => setActiveFilters({});

  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  // ─── Data Aggregation Engine (Schema-Agnostic) ────────────────────

  const aggregatedData = useMemo(() => {
    if (!rawData || rawData.length === 0 || numberColumns.length === 0) return null;

    // 1. Filter rows
    const filteredRows = rawData.filter(row => {
      return Object.entries(activeFilters).every(([groupType, activeKeys]) => {
        if (activeKeys.length === 0) return true;
        const rowValue = String(row[groupType]);
        return activeKeys.includes(rowValue);
      });
    });

    if (filteredRows.length === 0) return null;

    // 2. Aggregate KPIs — one per numeric column
    const kpis = numberColumns.slice(0, 4).map((col, i) => {
      let total = 0;
      let count = 0;
      filteredRows.forEach(row => {
        const val = parseFloat(row[col.key]);
        if (!isNaN(val)) {
          total += val;
          count++;
        }
      });

      // Heuristic: if average < 100, show as average (rate-like); otherwise show as sum
      const avg = count > 0 ? total / count : 0;
      const isRateLike = avg < 100 && avg > 0;
      const displayValue = isRateLike ? avg : total;

      // Format
      let formatted: string;
      if (displayValue >= 1000000) formatted = `${(displayValue / 1000000).toFixed(1)}M`;
      else if (displayValue >= 1000) formatted = `${(displayValue / 1000).toFixed(0)}K`;
      else if (isRateLike) formatted = displayValue.toFixed(1);
      else formatted = Math.round(displayValue).toLocaleString();

      // Deterministic pseudo-change
      const hash = filteredRows.length;
      const changeVal = ((hash * (i + 1)) % 15) + 2;
      const isPositive = (hash * (i + 1)) % 3 !== 0;

      return {
        label: col.label,
        value: formatted,
        change: `${isPositive ? '+' : '-'}${changeVal}%`,
        changeType: isPositive ? 'positive' as const : 'negative' as const,
        isAvg: isRateLike,
      };
    });

    // 3. Bar Chart — first numeric column grouped by first string dimension
    const barDimension = stringColumns[0];
    const barMetric = numberColumns[0];
    let revenueBreakdown: { label: string; value: number; color: string }[] = [];
    let maxBarValue = 1;

    if (barDimension && barMetric) {
      const grouped: Record<string, number> = {};
      filteredRows.forEach(row => {
        const key = String(row[barDimension.key]);
        const val = parseFloat(row[barMetric.key]) || 0;
        grouped[key] = (grouped[key] || 0) + val;
      });

      revenueBreakdown = Object.entries(grouped)
        .map(([label, value], i) => ({
          label,
          value: value >= 1000 ? Math.round(value / 1000) : Math.round(value * 10) / 10,
          color: COLOR_PALETTE[i % COLOR_PALETTE.length],
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);

      maxBarValue = Math.max(...revenueBreakdown.map(d => d.value), 1);
    }

    // 4. Distribution Chart — second string dimension (or first if only one)
    const distDimension = stringColumns.length > 1 ? stringColumns[1] : stringColumns[0];
    let segments: { label: string; percentage: number; color: string }[] = [];

    if (distDimension) {
      const grouped: Record<string, number> = {};
      let total = 0;
      filteredRows.forEach(row => {
        const key = String(row[distDimension.key]);
        const val = numberColumns[0] ? (parseFloat(row[numberColumns[0].key]) || 0) : 1;
        grouped[key] = (grouped[key] || 0) + val;
        total += val;
      });

      segments = Object.entries(grouped)
        .map(([label, value], i) => ({
          label,
          percentage: total > 0 ? Math.round((value / total) * 1000) / 10 : 0,
          color: COLOR_PALETTE[(i + 3) % COLOR_PALETTE.length],
        }))
        .sort((a, b) => b.percentage - a.percentage);
    }

    const barLabel = barMetric ? barMetric.label : '';
    const barUnit = (revenueBreakdown[0]?.value || 0) >= 100 ? 'K' : '';
    const distLabel = distDimension ? distDimension.label : '';

    return { kpis, revenueBreakdown, segments, maxBarValue, barLabel, barUnit, distLabel };
  }, [rawData, activeFilters, numberColumns, stringColumns]);


  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  };

  if (loading) return null;
  if (config.isEnabled === false) return null;

  return (
    <section id="insight-lab" className="section relative overflow-hidden py-16 md:py-24">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50/50 dark:from-gray-950 dark:via-[#0a0a0f] dark:to-gray-950" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary-300/10 dark:bg-primary-500/[0.03] rounded-full -translate-x-1/2 -translate-y-1/2 blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-300/10 dark:bg-purple-500/[0.03] rounded-full translate-x-1/3 translate-y-1/3 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)', backgroundSize: '40px 40px' }}
        />
      </div>

      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        className="relative z-10 max-w-6xl mx-auto px-4"
      >
        {/* Title */}
        <motion.div variants={itemVariants} className="mb-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center">
              <Activity size={14} className="text-primary-600 dark:text-primary-400" />
            </div>
            <span className="text-[10px] font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-purple-600 dark:from-primary-400 dark:to-purple-400 uppercase tracking-[0.2em]">Live Demo</span>
          </div>
          <h2
            ref={titleRef}
            className={`text-3xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white mb-4 tracking-tight ${titleInView ? 'animate-underline' : ''}`}
          >
            <ThanosText
              normalText={config.title}
              funText={config.funTitle}
              isFunMode={isMusicPlaying}
            />
          </h2>
        </motion.div>

        <motion.p variants={itemVariants} className="text-gray-500 dark:text-gray-400 max-w-2xl mb-10 text-sm md:text-base leading-relaxed">
          <ThanosText
            normalText={config.subtitle}
            funText={config.funSubtitle}
            isFunMode={isMusicPlaying}
          />
        </motion.p>

        {/* ─── Dashboard Frame ────────────────────────────────────────── */}
        <motion.div variants={itemVariants} className="relative rounded-2xl md:rounded-[2rem] bg-white/40 dark:bg-gray-900/40 backdrop-blur-xl border border-gray-200/50 dark:border-white/10 shadow-2xl shadow-gray-200/50 dark:shadow-black/50 overflow-hidden">
          
          {/* Mac-style header */}
          <div className="h-12 bg-gray-50/50 dark:bg-black/20 border-b border-gray-200/50 dark:border-white/5 flex items-center px-4 md:px-6 justify-between">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400/80" />
              <div className="w-3 h-3 rounded-full bg-amber-400/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
            </div>
            <div className="text-[10px] font-medium text-gray-400 dark:text-gray-500 tracking-widest uppercase flex items-center gap-2">
              <Lock size={10} />
              interactive-dashboard.local
            </div>
            <div className="w-12" />
          </div>

          <div className="p-4 md:p-8">
            {/* Filters Section — auto-generated from string columns */}
            {stringColumns.length > 0 && (
              <div className="mb-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Filter size={14} className="text-primary-500" />
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-[0.1em]">Control Panel</span>
                    <span className="text-[10px] text-gray-400 ml-2 font-medium">(Multi-select enabled)</span>
                  </div>
                  
                  <AnimatePresence>
                    {hasActiveFilters && (
                      <motion.button
                        onClick={clearFilters}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors uppercase tracking-wider self-start md:self-auto"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                      >
                        <X size={10} /> Reset Filters
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap gap-x-8 gap-y-5 p-4 rounded-xl md:rounded-2xl bg-gray-50/80 dark:bg-white/[0.02] border border-gray-100 dark:border-white/[0.05]">
                  {stringColumns.map(col => (
                    <div key={col.key} className="flex flex-col gap-2">
                      <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">{col.label}</span>
                      <div className="flex flex-wrap gap-1 bg-gray-200/50 dark:bg-black/20 p-1 rounded-xl">
                        {(col.uniqueValues || []).slice(0, 8).map(v => {
                          const isActive = activeFilters[col.key]?.includes(v);
                          return (
                            <button
                              key={v}
                              onClick={() => handleFilterClick(col.key, v)}
                              className={`relative px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors z-10 ${
                                isActive ? 'text-primary-700 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                              }`}
                            >
                              {isActive && (
                                <motion.div
                                  layoutId={`filter-active-${col.key}-${v}`}
                                  className="absolute inset-0 bg-white dark:bg-white/10 rounded-lg shadow-sm border border-gray-200/50 dark:border-white/10 -z-10"
                                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                />
                              )}
                              {v}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dashboard Grid */}
            <AnimatePresence mode="wait">
              {aggregatedData ? (
                <motion.div
                  key={JSON.stringify(activeFilters)}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="grid md:grid-cols-3 gap-4 md:gap-6"
                >
                  {/* KPI Cards */}
                  <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {aggregatedData.kpis.map((kpi, i) => (
                      <motion.div
                        key={kpi.label}
                        className="group relative overflow-hidden rounded-2xl border border-gray-200/50 dark:border-white/5 bg-gradient-to-br from-white to-gray-50/50 dark:from-white/[0.03] dark:to-transparent p-5 md:p-6 shadow-sm hover:shadow-xl hover:shadow-primary-500/5 dark:hover:shadow-primary-500/10 hover:-translate-y-1 transition-all duration-500"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05, duration: 0.5 }}
                      >
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary-400/10 dark:bg-primary-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-primary-500/20 transition-colors duration-500" />
                        
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest mb-2 flex items-center justify-between relative z-10">
                          {kpi.label}
                          {kpi.isAvg && <span className="text-[8px] text-gray-300 dark:text-gray-600 font-medium normal-case">avg</span>}
                          <Sparkles size={10} className="text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 group-hover:text-primary-400 transition-all duration-300" />
                        </p>
                        
                        <div className="flex items-baseline gap-2 relative z-10">
                          <p className="text-3xl md:text-4xl font-bold font-serif text-gray-900 dark:text-white tracking-tight">{kpi.value}</p>
                        </div>

                        {kpi.change && (
                          <div className={`mt-3 flex items-center gap-1.5 text-xs font-bold px-2 py-1 w-fit rounded-md relative z-10 ${
                            kpi.changeType === 'positive' ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10' :
                            kpi.changeType === 'negative' ? 'text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-500/10' : 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800'
                          }`}>
                            {kpi.changeType === 'positive' ? <TrendingUp size={12} /> :
                             kpi.changeType === 'negative' ? <TrendingDown size={12} /> : <Minus size={12} />}
                            {kpi.change} <span className="opacity-70 font-medium ml-0.5">YoY</span>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  {/* Revenue Breakdown */}
                  {aggregatedData.revenueBreakdown.length > 0 && (
                    <div className="md:col-span-2 rounded-2xl border border-gray-200/50 dark:border-white/5 bg-white dark:bg-white/[0.02] p-6 shadow-sm relative overflow-hidden">
                      <div className="flex items-center justify-between mb-8 relative z-10">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <BarChart3 size={16} className="text-primary-500" />
                          {aggregatedData.barLabel} Breakdown
                        </h3>
                        <span className="px-2.5 py-1 rounded-md bg-gray-100 dark:bg-white/5 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Custom Slice
                        </span>
                      </div>
                      
                      <div className="space-y-5 relative z-10">
                        {aggregatedData.revenueBreakdown.map((item, i) => (
                          <div key={item.label} className="group relative">
                            <div className="flex justify-between text-sm mb-2">
                              <span className="font-medium text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{item.label}</span>
                              <span className="font-bold text-gray-900 dark:text-white font-serif">{item.value.toLocaleString()}{aggregatedData.barUnit}</span>
                            </div>
                            <div className="h-3 bg-gray-100 dark:bg-white/[0.04] rounded-full overflow-hidden relative">
                              <motion.div
                                className="absolute top-0 left-0 h-full rounded-full"
                                style={{ backgroundColor: item.color }}
                                initial={{ width: 0 }}
                                animate={{ width: `${(item.value / aggregatedData.maxBarValue) * 100}%` }}
                                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20" />
                              </motion.div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Segment Distribution */}
                  {aggregatedData.segments.length > 0 && (
                    <div className="rounded-2xl border border-gray-200/50 dark:border-white/5 bg-white dark:bg-white/[0.02] p-6 shadow-sm flex flex-col relative overflow-hidden">
                      <div className="flex items-center justify-between mb-8 relative z-10">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Layers size={16} className="text-purple-500" />
                          {aggregatedData.distLabel} Split
                        </h3>
                      </div>
                      
                      <div className="space-y-5 flex-1 relative z-10">
                        {aggregatedData.segments.map((seg, i) => (
                          <motion.div
                            key={seg.label}
                            className="flex items-center gap-3 group"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                          >
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 group-hover:scale-110 transition-transform">
                               <div className="w-3 h-3 rounded-full" style={{ backgroundColor: seg.color }} />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center mb-1.5">
                                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{seg.label}</span>
                                <span className="text-sm font-bold text-gray-900 dark:text-white font-serif">{seg.percentage}%</span>
                              </div>
                              <div className="h-1.5 bg-gray-100 dark:bg-white/[0.04] rounded-full overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full relative"
                                  style={{ backgroundColor: seg.color }}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${seg.percentage}%` }}
                                  transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                                />
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      <a
                        href={config.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-8 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-white bg-gray-900 dark:bg-white/10 hover:bg-gray-800 dark:hover:bg-white/20 transition-all uppercase tracking-wider relative z-10"
                      >
                        <ExternalLink size={12} />
                        Full Dashboard
                      </a>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="md:col-span-3 py-20 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Filter size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Data Found</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">This specific combination of filters yields no results.</p>
                  <button onClick={clearFilters} className="mt-4 text-primary-500 text-sm font-medium hover:underline">Clear Filters</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default InsightLab;
