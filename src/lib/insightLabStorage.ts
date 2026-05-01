import { supabase } from './supabaseClient';

// ─── Schema-Agnostic Types ─────────────────────────────────────────

export interface InsightLabConfig {
  isEnabled: boolean;
  title: string;
  funTitle: string;
  subtitle: string;
  funSubtitle: string;
  demoUrl: string;
  // Column display overrides (optional rename/hide)
  columnLabels?: Record<string, string>;   // e.g. { "shipDays": "Avg Ship Days" }
  hiddenColumns?: string[];                // columns to exclude from display
}

// Data is now a generic array of records — any shape
export type InsightLabDataRow = Record<string, any>;

export const DEFAULT_LAB_CONFIG: InsightLabConfig = {
  isEnabled: true,
  title: "Insight Lab",
  funTitle: "Play With Data 🎮",
  subtitle: "This interactive dashboard module uses real business data from my Sales Intelligence project. Click any filter segment below to watch the KPIs and charts react in real-time.",
  funSubtitle: "Okay, THIS is the cool part! 🤩 Click the filters below and watch the numbers dance. This isn't just a static image — it's a LIVE React dashboard! 🎯",
  demoUrl: "https://interactive-sales-intelligence-dashboard.streamlit.app/",
};

// ─── Default Sample Data ────────────────────────────────────────────

export const generateDefaultLabData = (): InsightLabDataRow[] => {
  const regions = ['West', 'East', 'Central', 'South'];
  const segments = ['Consumer', 'Corporate', 'Home Office'];
  const categories = ['Technology', 'Furniture', 'Office Supplies'];
  
  const data: InsightLabDataRow[] = [];
  
  regions.forEach(region => {
    segments.forEach(segment => {
      categories.forEach(category => {
        const rMultiplier = region === 'West' ? 1.4 : region === 'East' ? 1.2 : region === 'Central' ? 1.0 : 0.8;
        const sMultiplier = segment === 'Consumer' ? 1.5 : segment === 'Corporate' ? 1.1 : 0.8;
        const cMultiplier = category === 'Technology' ? 1.4 : category === 'Furniture' ? 1.2 : 1.0;
        
        const baseSales = 20000;
        const baseOrders = 50;
        
        data.push({
          region,
          segment,
          category,
          sales: Math.round(baseSales * rMultiplier * sMultiplier * cMultiplier),
          orders: Math.round(baseOrders * rMultiplier * sMultiplier * cMultiplier),
          shipDays: Math.round((3.5 + Math.random() * 1.5) * 10) / 10
        });
      });
    });
  });
  
  return data;
};

export const DEFAULT_LAB_DATA = generateDefaultLabData();

// ─── Schema Auto-Detection Engine ───────────────────────────────────

export interface DetectedColumn {
  key: string;
  label: string;
  type: 'string' | 'number';
  uniqueValues?: string[];  // for string columns: unique filter values
}

export const detectSchema = (data: InsightLabDataRow[], config?: InsightLabConfig): DetectedColumn[] => {
  if (!data || data.length === 0) return [];

  const firstRow = data[0];
  const columns: DetectedColumn[] = [];

  const hiddenCols = new Set(config?.hiddenColumns || []);

  for (const key of Object.keys(firstRow)) {
    if (hiddenCols.has(key)) continue;

    // Sample multiple rows to determine type
    let isNumber = true;
    const stringValues = new Set<string>();

    for (let i = 0; i < Math.min(data.length, 50); i++) {
      const val = data[i][key];
      if (val === null || val === undefined) continue;
      if (typeof val === 'number') {
        // stays number
      } else if (typeof val === 'string') {
        const parsed = parseFloat(val);
        if (isNaN(parsed)) {
          isNumber = false;
          stringValues.add(val);
        }
      } else {
        isNumber = false;
      }
    }

    // If all values parsed as numbers
    if (isNumber) {
      // Collect all unique values if it looks like a small enum of numbers
      columns.push({
        key,
        label: config?.columnLabels?.[key] || formatColumnLabel(key),
        type: 'number',
      });
    } else {
      // Collect unique string values for filters
      const allValues = new Set<string>();
      data.forEach(row => {
        const val = row[key];
        if (val !== null && val !== undefined) allValues.add(String(val));
      });

      columns.push({
        key,
        label: config?.columnLabels?.[key] || formatColumnLabel(key),
        type: 'string',
        uniqueValues: Array.from(allValues).sort(),
      });
    }
  }

  return columns;
};

/** Converts snake_case / camelCase to Title Case */
const formatColumnLabel = (key: string): string => {
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, c => c.toUpperCase());
};

// ─── CSV Parser ─────────────────────────────────────────────────────

export const parseCSV = (csvText: string): InsightLabDataRow[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  // Parse header
  const headers = parseCSVLine(lines[0]);

  const rows: InsightLabDataRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length !== headers.length) continue;

    const row: InsightLabDataRow = {};
    headers.forEach((header, j) => {
      const val = values[j].trim();
      // Try to parse as number
      const num = parseFloat(val);
      if (!isNaN(num) && val !== '') {
        row[header.trim()] = num;
      } else {
        row[header.trim()] = val;
      }
    });
    rows.push(row);
  }

  return rows;
};

/** Parses a single CSV line, respecting quoted fields */
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
};

// ─── Supabase Storage ───────────────────────────────────────────────

export const getInsightLabConfig = async (): Promise<InsightLabConfig> => {
  try {
    const { data, error } = await supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'insight_lab_config')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return DEFAULT_LAB_CONFIG;
      throw error;
    }

    return data?.value ? JSON.parse(data.value) : DEFAULT_LAB_CONFIG;
  } catch (e) {
    console.warn('Error fetching insight lab config:', e);
    return DEFAULT_LAB_CONFIG;
  }
};

export const saveInsightLabConfig = async (config: InsightLabConfig): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('portfolio_settings')
      .upsert({ key: 'insight_lab_config', value: JSON.stringify(config) });

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Error saving insight lab config:', e);
    return false;
  }
};

export const getInsightLabData = async (): Promise<InsightLabDataRow[]> => {
  try {
    const { data, error } = await supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'insight_lab_data')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return DEFAULT_LAB_DATA;
      throw error;
    }

    return data?.value ? JSON.parse(data.value) : DEFAULT_LAB_DATA;
  } catch (e) {
    console.warn('Error fetching insight lab data:', e);
    return DEFAULT_LAB_DATA;
  }
};

export const saveInsightLabData = async (dataRows: InsightLabDataRow[]): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('portfolio_settings')
      .upsert({ key: 'insight_lab_data', value: JSON.stringify(dataRows) });

    if (error) throw error;
    return true;
  } catch (e) {
    console.error('Error saving insight lab data:', e);
    return false;
  }
};
