import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Plus, Trash2, X, ChevronDown, ChevronUp, Wand2, Eye, Briefcase, Zap, Wrench, FolderKanban, Link2, GripVertical, AlertCircle, Users, Clock, Mail, Target, Database, FlaskConical, Lightbulb, TrendingUp } from 'lucide-react';
import {
  RecruiterSettings, RecruiterTool, RecruiterMetric, RecruiterProject, RecruiterQuickLink,
  RecruiterVisitor, getRecruiterSettings, saveRecruiterSettings, DEFAULT_RECRUITER_SETTINGS,
  getRecruiterVisitors, clearRecruiterVisitors,
  RecruiterProjectNarrative, getRecruiterNarratives, saveRecruiterNarratives,
} from '../../lib/recruiterStorage';
import { getVisibleProjects } from '../../lib/projectStorage';
import { Project } from '../../types';

const AVAILABILITY_OPTIONS = [
  'Available Immediately',
  'Open to Offers',
  'Not Available',
];

const TOOL_EMOJI_SUGGESTIONS = ['🐍', '🗄️', '📊', '📗', '⚡', '🤖', '🐼', '📈', '💻', '🔧', '🎯', '📉', '🧮', '🔬', '🌐'];

const NARRATIVE_FIELDS = [
  { key: 'problem', label: 'Problem', placeholder: 'What business/technical problem did this solve?', icon: Target, color: 'text-red-500' },
  { key: 'data', label: 'Data', placeholder: 'What data did you work with? (size, source, format)', icon: Database, color: 'text-blue-500' },
  { key: 'method', label: 'Method', placeholder: 'What techniques/tools/algorithms did you use?', icon: FlaskConical, color: 'text-purple-500' },
  { key: 'insight', label: 'Insight', placeholder: 'What did you discover or learn?', icon: Lightbulb, color: 'text-amber-500' },
  { key: 'businessImpact', label: 'Business Impact', placeholder: 'How did this create value? (metrics, outcomes)', icon: TrendingUp, color: 'text-emerald-500' },
] as const;

const RecruiterModeManager: React.FC = () => {
  const [settings, setSettings] = useState<RecruiterSettings>(DEFAULT_RECRUITER_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('general');
  const [customAvailability, setCustomAvailability] = useState('');
  const [visitors, setVisitors] = useState<RecruiterVisitor[]>([]);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  
  // Narrative editor state
  const [liveProjects, setLiveProjects] = useState<Project[]>([]);
  const [narratives, setNarratives] = useState<RecruiterProjectNarrative[]>([]);
  const [narrativeSaving, setNarrativeSaving] = useState(false);
  const [narrativeSaved, setNarrativeSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await getRecruiterSettings();
      setSettings(data);
      if (!AVAILABILITY_OPTIONS.includes(data.availability)) {
        setCustomAvailability(data.availability);
      }
      setLoading(false);
    };
    load();
  }, []);

  // Load visitors when the Visitors tab is selected
  useEffect(() => {
    if (activeSection === 'visitors') {
      const loadVisitors = async () => {
        setVisitorsLoading(true);
        const data = await getRecruiterVisitors();
        setVisitors(data);
        setVisitorsLoading(false);
      };
      loadVisitors();
    }
  }, [activeSection]);

  // Load projects + narratives when the Projects tab is selected
  useEffect(() => {
    if (activeSection === 'projects') {
      const loadProjectData = async () => {
        const [projects, narrs] = await Promise.all([
          getVisibleProjects(),
          getRecruiterNarratives()
        ]);
        setLiveProjects(projects);
        setNarratives(narrs);
      };
      loadProjectData();
    }
  }, [activeSection]);

  const handleClearVisitors = async () => {
    if (confirm('Clear all recruiter visitor records? This cannot be undone.')) {
      await clearRecruiterVisitors();
      setVisitors([]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const [successSettings, successNarratives] = await Promise.all([
      saveRecruiterSettings(settings),
      saveRecruiterNarratives(narratives)
    ]);
    setSaving(false);
    if (successSettings && successNarratives) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleSaveNarratives = async () => {
    setNarrativeSaving(true);
    const success = await saveRecruiterNarratives(narratives);
    setNarrativeSaving(false);
    if (success) {
      setNarrativeSaved(true);
      setTimeout(() => setNarrativeSaved(false), 3000);
    }
  };

  const updateNarrative = (projectId: number, field: string, value: string) => {
    setNarratives(prev => {
      const existing = prev.find(n => n.projectId === projectId);
      if (existing) {
        return prev.map(n => n.projectId === projectId ? { ...n, [field]: value } : n);
      }
      return [...prev, { projectId, problem: '', data: '', method: '', insight: '', businessImpact: '', [field]: value }];
    });
  };

  const handleReset = () => {
    if (confirm('Reset all recruiter mode settings to defaults? This cannot be undone until you save.')) {
      setSettings({ ...DEFAULT_RECRUITER_SETTINGS });
    }
  };

  const updateField = <K extends keyof RecruiterSettings>(key: K, value: RecruiterSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Tool CRUD
  const addTool = () => updateField('tools', [...settings.tools, { name: '', icon: '🔧' }]);
  const updateTool = (i: number, field: keyof RecruiterTool, val: string) => {
    const tools = [...settings.tools];
    tools[i] = { ...tools[i], [field]: val };
    updateField('tools', tools);
  };
  const removeTool = (i: number) => updateField('tools', settings.tools.filter((_, idx) => idx !== i));

  // Metric CRUD
  const addMetric = () => updateField('metrics', [...settings.metrics, { label: '', value: '' }]);
  const updateMetric = (i: number, field: keyof RecruiterMetric, val: string) => {
    const metrics = [...settings.metrics];
    metrics[i] = { ...metrics[i], [field]: val };
    updateField('metrics', metrics);
  };
  const removeMetric = (i: number) => updateField('metrics', settings.metrics.filter((_, idx) => idx !== i));

  // Quick Link CRUD
  const addQuickLink = () => updateField('quickLinks', [...settings.quickLinks, { label: '', url: '', icon: 'ExternalLink' }]);
  const updateQuickLink = (i: number, field: keyof RecruiterQuickLink, val: string) => {
    const links = [...settings.quickLinks];
    links[i] = { ...links[i], [field]: val };
    updateField('quickLinks', links);
  };
  const removeQuickLink = (i: number) => updateField('quickLinks', settings.quickLinks.filter((_, idx) => idx !== i));

  const sections = [
    { id: 'general', label: 'General', icon: Briefcase },
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'metrics', label: 'Metrics', icon: Zap },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'links', label: 'Quick Links', icon: Link2 },
    { id: 'visitors', label: `Visitors (${visitors.length})`, icon: Users },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Eye className="text-primary-500" size={28} />
            Recruiter Mode
          </h1>
          <p className="text-gray-500 mt-2">Manage the minimal recruiter snapshot that visitors see when they toggle "⚡ Recruiter Mode".</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all text-sm">
            <Wand2 size={16} />
            Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all text-sm disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {sections.map(s => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeSection === s.id
                  ? 'bg-primary-50 text-primary-600 border border-primary-200'
                  : 'text-gray-500 hover:bg-gray-50 border border-transparent'
              }`}
            >
              <Icon size={16} />
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
        >
          {/* ═══ General ═══ */}
          {activeSection === 'general' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Role</label>
                <input
                  type="text"
                  value={settings.targetRole}
                  onChange={e => updateField('targetRole', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="e.g., Data Analyst / BI Specialist"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Availability Status</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {AVAILABILITY_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      onClick={() => { updateField('availability', opt); setCustomAvailability(''); }}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        settings.availability === opt
                          ? 'bg-primary-50 text-primary-600 border-2 border-primary-300'
                          : 'bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Or custom:</span>
                  <input
                    type="text"
                    value={AVAILABILITY_OPTIONS.includes(settings.availability) ? customAvailability : settings.availability}
                    onChange={e => { setCustomAvailability(e.target.value); updateField('availability', e.target.value); }}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-sm"
                    placeholder="e.g., Available from June 2025"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Highlight Text</label>
                <textarea
                  value={settings.highlightText}
                  onChange={e => updateField('highlightText', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                  placeholder="One-liner about yourself that recruiters will see first..."
                />
                <p className="text-xs text-gray-400 mt-1">{settings.highlightText.length}/200 characters recommended</p>
              </div>
            </div>
          )}

          {/* ═══ Tools ═══ */}
          {activeSection === 'tools' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-gray-500">Add your strongest tools with emoji icons.</p>
                <button onClick={addTool} className="flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors">
                  <Plus size={16} /> Add Tool
                </button>
              </div>
              {settings.tools.map((tool, i) => (
                <motion.div key={i} layout className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <GripVertical size={16} className="text-gray-300 cursor-grab" />
                  <div className="relative">
                    <input
                      type="text"
                      value={tool.icon}
                      onChange={e => updateTool(i, 'icon', e.target.value)}
                      className="w-12 h-10 text-center text-lg rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                      title="Emoji icon"
                    />
                  </div>
                  <input
                    type="text"
                    value={tool.name}
                    onChange={e => updateTool(i, 'name', e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm"
                    placeholder="Tool name"
                  />
                  <button onClick={() => removeTool(i)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
              <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-600 font-medium mb-2 flex items-center gap-1"><AlertCircle size={12} /> Suggested emoji icons:</p>
                <div className="flex flex-wrap gap-2">
                  {TOOL_EMOJI_SUGGESTIONS.map(e => (
                    <span key={e} className="text-lg cursor-pointer hover:scale-125 transition-transform" title="Click to copy" onClick={() => navigator.clipboard.writeText(e)}>{e}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══ Metrics ═══ */}
          {activeSection === 'metrics' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-gray-500">Key metrics recruiters see at a glance (4 recommended).</p>
                <button onClick={addMetric} className="flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors">
                  <Plus size={16} /> Add Metric
                </button>
              </div>
              {settings.metrics.map((metric, i) => (
                <motion.div key={i} layout className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <GripVertical size={16} className="text-gray-300" />
                  <input
                    type="text"
                    value={metric.value}
                    onChange={e => updateMetric(i, 'value', e.target.value)}
                    className="w-24 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm font-bold text-center"
                    placeholder="97%"
                  />
                  <input
                    type="text"
                    value={metric.label}
                    onChange={e => updateMetric(i, 'label', e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm"
                    placeholder="Metric label"
                  />
                  <button onClick={() => removeMetric(i)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}

          {/* ═══ Projects ═══ */}
          {activeSection === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <p className="text-sm text-gray-500">Projects are synced from your live database. Add a recruiter-facing <strong>narrative</strong> to each project below.</p>
                  <p className="text-xs text-gray-400 mt-1">Framework: Problem → Data → Method → Insight → Business Impact</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <a href="/admin/projects" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <FolderKanban size={12} /> Manage Projects
                  </a>
                  <button
                    onClick={handleSaveNarratives}
                    disabled={narrativeSaving}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm transition-colors disabled:opacity-60"
                  >
                    <Save size={14} /> {narrativeSaving ? 'Saving...' : narrativeSaved ? '✓ Saved!' : 'Save Narratives'}
                  </button>
                </div>
              </div>

              {liveProjects.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <FolderKanban size={32} className="mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No visible projects found</p>
                  <p className="text-xs mt-1">Add projects from the <a href="/admin/projects" className="text-primary-500 hover:underline">Project Manager</a>.</p>
                </div>
              ) : (
                liveProjects.map((project) => {
                  const narrative = narratives.find(n => n.projectId === project.id);
                  return (
                    <div key={project.id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                      {/* Project header (read-only) */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900 text-sm">{project.title}</h3>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{project.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {project.tags.slice(0, 5).map((t, j) => (
                              <span key={j} className="text-[10px] font-medium px-1.5 py-0.5 bg-white rounded border border-gray-200 text-gray-500">{t}</span>
                            ))}
                          </div>
                        </div>
                        {project.impact && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-primary-50 text-primary-600 border border-primary-100 uppercase tracking-wider shrink-0">{project.impact}</span>
                        )}
                      </div>

                      {/* Narrative fields */}
                      <div className="grid gap-3 pt-2 border-t border-gray-200">
                        {NARRATIVE_FIELDS.map(field => {
                          const FieldIcon = field.icon;
                          return (
                            <div key={field.key} className="flex gap-3 items-start">
                              <div className={`w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 mt-1`}>
                                <FieldIcon size={13} className={field.color} />
                              </div>
                              <div className="flex-1">
                                <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${field.color}`}>{field.label}</label>
                                <textarea
                                  rows={2}
                                  value={(narrative as any)?.[field.key] || ''}
                                  onChange={e => updateNarrative(project.id, field.key, e.target.value)}
                                  className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none text-sm resize-none leading-relaxed"
                                  placeholder={field.placeholder}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ═══ Quick Links ═══ */}
          {activeSection === 'links' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-gray-500">Links shown in the quick access section (Resume URL auto-populates from Resume Manager).</p>
                <button onClick={addQuickLink} className="flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors">
                  <Plus size={16} /> Add Link
                </button>
              </div>
              {settings.quickLinks.map((link, i) => (
                <motion.div key={i} layout className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <GripVertical size={16} className="text-gray-300" />
                  <input type="text" value={link.icon} onChange={e => updateQuickLink(i, 'icon', e.target.value)} className="w-28 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm" placeholder="Icon name" />
                  <input type="text" value={link.label} onChange={e => updateQuickLink(i, 'label', e.target.value)} className="w-28 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm" placeholder="Label" />
                  <input type="text" value={link.url} onChange={e => updateQuickLink(i, 'url', e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-sm" placeholder="URL" />
                  <button onClick={() => removeQuickLink(i)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}

          {/* ═══ Visitors ═══ */}
          {activeSection === 'visitors' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-gray-500">Recruiters who entered Recruiter Mode on your portfolio.</p>
                {visitors.length > 0 && (
                  <button onClick={handleClearVisitors} className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors">
                    <Trash2 size={14} />
                    Clear All
                  </button>
                )}
              </div>
              {visitorsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                </div>
              ) : visitors.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Users size={32} className="mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No visitors yet</p>
                  <p className="text-xs mt-1">When recruiters enter Recruiter Mode, their emails will appear here.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {visitors.map((visitor, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 font-bold text-sm">
                        {visitor.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Mail size={12} className="text-gray-400" />
                          <p className="text-sm font-medium text-gray-900 truncate">{visitor.email}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Clock size={10} className="text-gray-300" />
                          <p className="text-xs text-gray-400">
                            {`${new Date(visitor.timestamp).getDate().toString().padStart(2, '0')}/${(new Date(visitor.timestamp).getMonth() + 1).toString().padStart(2, '0')}/${new Date(visitor.timestamp).getFullYear()}, ${new Date(visitor.timestamp).toLocaleTimeString('en-US')}`}
                          </p>
                        </div>
                      </div>
                      <div className="hidden md:block text-[10px] text-gray-300 max-w-[200px] truncate">
                        {visitor.userAgent.includes('Mobile') ? '📱 Mobile' : '💻 Desktop'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default RecruiterModeManager;
