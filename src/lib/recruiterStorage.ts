import { supabase } from './supabaseClient';

// ─── Types ──────────────────────────────────────────────────────────

export interface RecruiterTool {
  name: string;
  icon: string; // lucide icon key or emoji
}

export interface RecruiterMetric {
  label: string;
  value: string;
}

export interface RecruiterProject {
  title: string;
  description: string;
  impact: string;
  link: string;
  github: string;
  tags: string[];
}

export interface RecruiterQuickLink {
  label: string;
  url: string;
  icon: string; // lucide icon key
}

export interface RecruiterSettings {
  targetRole: string;
  availability: string; // "Available Immediately" | "Open to Offers" | "Not Available" | custom
  highlightText: string;
  tools: RecruiterTool[];
  metrics: RecruiterMetric[];
  projects: RecruiterProject[];
  quickLinks: RecruiterQuickLink[];
}

// ─── Defaults ───────────────────────────────────────────────────────

export const DEFAULT_RECRUITER_SETTINGS: RecruiterSettings = {
  targetRole: 'Data Analyst / BI Specialist',
  availability: 'Available Immediately',
  highlightText: 'I turn raw, chaotic data into clear business decisions — from dashboards that drive strategy to models that predict outcomes.',
  tools: [
    { name: 'Python', icon: '🐍' },
    { name: 'SQL', icon: '🗄️' },
    { name: 'Power BI', icon: '📊' },
    { name: 'Excel', icon: '📗' },
    { name: 'Streamlit', icon: '⚡' },
    { name: 'Scikit-learn', icon: '🤖' },
    { name: 'Pandas', icon: '🐼' },
    { name: 'Tableau', icon: '📈' },
  ],
  metrics: [
    { label: 'Model Accuracy', value: '97%' },
    { label: 'Data Points Processed', value: '500K+' },
    { label: 'Projects Completed', value: '15+' },
    { label: 'Dashboard Visualizations', value: '6+' },
  ],
  projects: [
    {
      title: 'Interactive Sales Intelligence Dashboard',
      description: 'Live Streamlit dashboard analyzing ~10,000 retail sales records with dynamic Plotly visualizations, KPI tracking, and real-time filtering.',
      impact: 'Live Dashboard',
      link: 'https://interactive-sales-intelligence-dashboard.streamlit.app/',
      github: 'https://github.com/Priyangshu713/Interactive-Sales-Intelligence-Dashboard',
      tags: ['Python', 'Streamlit', 'Plotly', 'Pandas'],
    },
    {
      title: 'Customer Churn Analysis',
      description: 'XGBoost predictive model on 505K+ records with Power BI dashboard for business insights.',
      impact: '93% Accuracy',
      link: 'https://github.com/Priyangshu713/Customer-Churn/tree/main',
      github: 'https://github.com/Priyangshu713/Customer-Churn/tree/main',
      tags: ['Python', 'XGBoost', 'Power BI', 'EDA'],
    },
    {
      title: 'Health Connect',
      description: 'Full-stack health data platform with 50+ health metrics and 3 AI models.',
      impact: 'Full-Stack AI App',
      link: 'https://health-connect-official.vercel.app/',
      github: 'https://github.com/Priyangshu713/Health-Connect-App',
      tags: ['Python', 'Django', 'Scikit-learn', 'ML'],
    },
  ],
  quickLinks: [
    { label: 'Resume', url: '', icon: 'FileText' },    // will use dynamic resume_url
    { label: 'GitHub', url: 'https://github.com/Priyangshu713', icon: 'Github' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/priyangshu-dutta-/', icon: 'Linkedin' },
    { label: 'Email', url: 'mailto:priyangshu713@gmail.com', icon: 'Mail' },
  ],
};

// ─── Storage Keys ───────────────────────────────────────────────────

const KEYS = {
  targetRole: 'recruiter_target_role',
  availability: 'recruiter_availability',
  highlightText: 'recruiter_highlight_text',
  tools: 'recruiter_tools',
  metrics: 'recruiter_metrics',
  projects: 'recruiter_projects',
  quickLinks: 'recruiter_quick_links',
} as const;

// ─── Fetch ──────────────────────────────────────────────────────────

export const getRecruiterSettings = async (): Promise<RecruiterSettings> => {
  try {
    const { data, error } = await supabase
      .from('portfolio_settings')
      .select('key, value')
      .like('key', 'recruiter_%');

    if (error) {
      console.error('Error fetching recruiter settings:', error);
      return { ...DEFAULT_RECRUITER_SETTINGS };
    }

    if (!data || data.length === 0) {
      return { ...DEFAULT_RECRUITER_SETTINGS };
    }

    const map: Record<string, string> = {};
    data.forEach((row: { key: string; value: string }) => {
      map[row.key] = row.value;
    });

    const parseJSON = <T>(key: string, fallback: T): T => {
      try {
        return map[key] ? JSON.parse(map[key]) : fallback;
      } catch {
        return fallback;
      }
    };

    return {
      targetRole: map[KEYS.targetRole] || DEFAULT_RECRUITER_SETTINGS.targetRole,
      availability: map[KEYS.availability] || DEFAULT_RECRUITER_SETTINGS.availability,
      highlightText: map[KEYS.highlightText] || DEFAULT_RECRUITER_SETTINGS.highlightText,
      tools: parseJSON(KEYS.tools, DEFAULT_RECRUITER_SETTINGS.tools),
      metrics: parseJSON(KEYS.metrics, DEFAULT_RECRUITER_SETTINGS.metrics),
      projects: parseJSON(KEYS.projects, DEFAULT_RECRUITER_SETTINGS.projects),
      quickLinks: parseJSON(KEYS.quickLinks, DEFAULT_RECRUITER_SETTINGS.quickLinks),
    };
  } catch (e) {
    console.warn('Network error fetching recruiter settings:', e);
    return { ...DEFAULT_RECRUITER_SETTINGS };
  }
};

// ─── Save ───────────────────────────────────────────────────────────

export const saveRecruiterSettings = async (settings: RecruiterSettings): Promise<boolean> => {
  try {
    const updates = [
      { key: KEYS.targetRole, value: settings.targetRole },
      { key: KEYS.availability, value: settings.availability },
      { key: KEYS.highlightText, value: settings.highlightText },
      { key: KEYS.tools, value: JSON.stringify(settings.tools) },
      { key: KEYS.metrics, value: JSON.stringify(settings.metrics) },
      { key: KEYS.projects, value: JSON.stringify(settings.projects) },
      { key: KEYS.quickLinks, value: JSON.stringify(settings.quickLinks) },
    ];

    const { error } = await supabase
      .from('portfolio_settings')
      .upsert(updates, { onConflict: 'key' });

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Error saving recruiter settings:', e);
    return false;
  }
};

// ─── Recruiter Visitor Tracking ─────────────────────────────────────

export interface RecruiterVisitor {
  email: string;
  timestamp: string;
  userAgent: string;
}

export const addRecruiterVisitor = async (email: string): Promise<boolean> => {
  try {
    // Fetch existing visitors
    const existing = await getRecruiterVisitors();

    // Avoid duplicates by email within the last 24 hours
    const now = new Date();
    const recentDuplicate = existing.find(v =>
      v.email.toLowerCase() === email.toLowerCase() &&
      (now.getTime() - new Date(v.timestamp).getTime()) < 86400000
    );
    if (recentDuplicate) return true; // Already tracked

    const visitor: RecruiterVisitor = {
      email,
      timestamp: now.toISOString(),
      userAgent: navigator.userAgent,
    };

    const updatedList = [visitor, ...existing].slice(0, 200); // Keep last 200

    const { error } = await supabase
      .from('portfolio_settings')
      .upsert({ key: 'recruiter_visitors', value: JSON.stringify(updatedList) }, { onConflict: 'key' });

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Error adding recruiter visitor:', e);
    return false;
  }
};

export const getRecruiterVisitors = async (): Promise<RecruiterVisitor[]> => {
  try {
    const { data, error } = await supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'recruiter_visitors')
      .maybeSingle();

    if (error) {
      console.error('Error fetching recruiter visitors:', error);
      return [];
    }

    return data?.value ? JSON.parse(data.value) : [];
  } catch (e) {
    console.warn('Error fetching recruiter visitors:', e);
    return [];
  }
};

export const clearRecruiterVisitors = async (): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('portfolio_settings')
      .upsert({ key: 'recruiter_visitors', value: '[]' }, { onConflict: 'key' });

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Error clearing recruiter visitors:', e);
    return false;
  }
};

// ─── Project Narratives (overlay on live projects) ──────────────────

export interface RecruiterProjectNarrative {
  projectId: number;
  problem: string;
  data: string;
  method: string;
  insight: string;
  businessImpact: string;
}

export const getRecruiterNarratives = async (): Promise<RecruiterProjectNarrative[]> => {
  try {
    const { data, error } = await supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'recruiter_project_narratives')
      .maybeSingle();

    if (error) {
      console.error('Error fetching recruiter narratives:', error);
      return [];
    }

    return data?.value ? JSON.parse(data.value) : [];
  } catch (e) {
    console.warn('Error fetching recruiter narratives:', e);
    return [];
  }
};

export const saveRecruiterNarratives = async (narratives: RecruiterProjectNarrative[]): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('portfolio_settings')
      .upsert({ key: 'recruiter_project_narratives', value: JSON.stringify(narratives) }, { onConflict: 'key' });

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Error saving recruiter narratives:', e);
    return false;
  }
};
