// ─── Insight Lab Sample Data ────────────────────────────────────────
// Based on the Interactive Sales Intelligence Dashboard
// Source: ~10,000 retail sales records (2015-2018)

export type FilterType = 'all' | 'region' | 'segment' | 'category';
export type FilterValue = string;

export interface InsightKPI {
  label: string;
  value: string;
  change?: string; // e.g., "+12%"
  changeType?: 'positive' | 'negative' | 'neutral';
}

export interface BarDataItem {
  label: string;
  value: number;
  color: string;
}

export interface SegmentItem {
  label: string;
  percentage: number;
  color: string;
}

export interface InsightDataSet {
  kpis: InsightKPI[];
  revenueBreakdown: BarDataItem[];
  segments: SegmentItem[];
}

// ─── Filter Options ─────────────────────────────────────────────────

export const FILTER_OPTIONS: { type: FilterType; label: string; values: { key: string; label: string }[] }[] = [
  {
    type: 'region',
    label: 'Region',
    values: [
      { key: 'west', label: 'West' },
      { key: 'east', label: 'East' },
      { key: 'central', label: 'Central' },
      { key: 'south', label: 'South' },
    ],
  },
  {
    type: 'segment',
    label: 'Segment',
    values: [
      { key: 'consumer', label: 'Consumer' },
      { key: 'corporate', label: 'Corporate' },
      { key: 'home_office', label: 'Home Office' },
    ],
  },
  {
    type: 'category',
    label: 'Category',
    values: [
      { key: 'technology', label: 'Technology' },
      { key: 'furniture', label: 'Furniture' },
      { key: 'office_supplies', label: 'Office Supplies' },
    ],
  },
];

// ─── Colors ─────────────────────────────────────────────────────────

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

// ─── Data ───────────────────────────────────────────────────────────

export const INSIGHT_DATA: Record<string, InsightDataSet> = {
  // Default — all data
  all: {
    kpis: [
      { label: 'Total Sales', value: '$2.26M', change: '+18%', changeType: 'positive' },
      { label: 'Orders', value: '4,922', change: '+12%', changeType: 'positive' },
      { label: 'Avg Order', value: '$459', change: '+5%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.0', change: '-0.5', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 836, color: COLORS.primary },
      { label: 'Furniture', value: 742, color: COLORS.purple },
      { label: 'Office Supplies', value: 719, color: COLORS.emerald },
    ],
    segments: [
      { label: 'Consumer', percentage: 50.8, color: COLORS.primary },
      { label: 'Corporate', percentage: 30.4, color: COLORS.purple },
      { label: 'Home Office', percentage: 18.8, color: COLORS.emerald },
    ],
  },

  // Regions
  west: {
    kpis: [
      { label: 'Total Sales', value: '$725K', change: '+22%', changeType: 'positive' },
      { label: 'Orders', value: '1,585', change: '+15%', changeType: 'positive' },
      { label: 'Avg Order', value: '$457', change: '+3%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '3.8', change: '-0.7', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 298, color: COLORS.primary },
      { label: 'Furniture', value: 225, color: COLORS.purple },
      { label: 'Office Supplies', value: 202, color: COLORS.emerald },
    ],
    segments: [
      { label: 'Consumer', percentage: 52.1, color: COLORS.primary },
      { label: 'Corporate', percentage: 29.8, color: COLORS.purple },
      { label: 'Home Office', percentage: 18.1, color: COLORS.emerald },
    ],
  },
  east: {
    kpis: [
      { label: 'Total Sales', value: '$678K', change: '+16%', changeType: 'positive' },
      { label: 'Orders', value: '1,440', change: '+10%', changeType: 'positive' },
      { label: 'Avg Order', value: '$471', change: '+7%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.1', change: '-0.3', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 256, color: COLORS.primary },
      { label: 'Furniture', value: 218, color: COLORS.purple },
      { label: 'Office Supplies', value: 204, color: COLORS.emerald },
    ],
    segments: [
      { label: 'Consumer', percentage: 49.3, color: COLORS.primary },
      { label: 'Corporate', percentage: 31.2, color: COLORS.purple },
      { label: 'Home Office', percentage: 19.5, color: COLORS.emerald },
    ],
  },
  central: {
    kpis: [
      { label: 'Total Sales', value: '$501K', change: '+11%', changeType: 'positive' },
      { label: 'Orders', value: '1,098', change: '+8%', changeType: 'positive' },
      { label: 'Avg Order', value: '$456', change: '+2%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.3', change: '+0.1', changeType: 'negative' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 180, color: COLORS.primary },
      { label: 'Furniture', value: 172, color: COLORS.purple },
      { label: 'Office Supplies', value: 149, color: COLORS.emerald },
    ],
    segments: [
      { label: 'Consumer', percentage: 51.4, color: COLORS.primary },
      { label: 'Corporate', percentage: 28.9, color: COLORS.purple },
      { label: 'Home Office', percentage: 19.7, color: COLORS.emerald },
    ],
  },
  south: {
    kpis: [
      { label: 'Total Sales', value: '$357K', change: '+8%', changeType: 'positive' },
      { label: 'Orders', value: '799', change: '+5%', changeType: 'positive' },
      { label: 'Avg Order', value: '$447', change: '-1%', changeType: 'negative' },
      { label: 'Avg Ship Days', value: '4.2', change: '-0.2', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 132, color: COLORS.primary },
      { label: 'Furniture', value: 127, color: COLORS.purple },
      { label: 'Office Supplies', value: 98, color: COLORS.emerald },
    ],
    segments: [
      { label: 'Consumer', percentage: 50.2, color: COLORS.primary },
      { label: 'Corporate', percentage: 31.8, color: COLORS.purple },
      { label: 'Home Office', percentage: 18.0, color: COLORS.emerald },
    ],
  },

  // Segments
  consumer: {
    kpis: [
      { label: 'Total Sales', value: '$1.15M', change: '+20%', changeType: 'positive' },
      { label: 'Orders', value: '2,501', change: '+14%', changeType: 'positive' },
      { label: 'Avg Order', value: '$460', change: '+4%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.0', change: '-0.4', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 425, color: COLORS.primary },
      { label: 'Furniture', value: 382, color: COLORS.purple },
      { label: 'Office Supplies', value: 343, color: COLORS.emerald },
    ],
    segments: [
      { label: 'West', percentage: 33.2, color: COLORS.sky },
      { label: 'East', percentage: 28.4, color: COLORS.amber },
      { label: 'Central', percentage: 22.1, color: COLORS.rose },
      { label: 'South', percentage: 16.3, color: COLORS.teal },
    ],
  },
  corporate: {
    kpis: [
      { label: 'Total Sales', value: '$687K', change: '+15%', changeType: 'positive' },
      { label: 'Orders', value: '1,497', change: '+10%', changeType: 'positive' },
      { label: 'Avg Order', value: '$459', change: '+6%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '3.9', change: '-0.6', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 260, color: COLORS.primary },
      { label: 'Furniture', value: 222, color: COLORS.purple },
      { label: 'Office Supplies', value: 205, color: COLORS.emerald },
    ],
    segments: [
      { label: 'West', percentage: 31.5, color: COLORS.sky },
      { label: 'East', percentage: 30.1, color: COLORS.amber },
      { label: 'Central', percentage: 21.8, color: COLORS.rose },
      { label: 'South', percentage: 16.6, color: COLORS.teal },
    ],
  },
  home_office: {
    kpis: [
      { label: 'Total Sales', value: '$425K', change: '+12%', changeType: 'positive' },
      { label: 'Orders', value: '924', change: '+7%', changeType: 'positive' },
      { label: 'Avg Order', value: '$460', change: '+3%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.2', change: '+0.1', changeType: 'negative' },
    ],
    revenueBreakdown: [
      { label: 'Technology', value: 161, color: COLORS.primary },
      { label: 'Furniture', value: 138, color: COLORS.purple },
      { label: 'Office Supplies', value: 126, color: COLORS.emerald },
    ],
    segments: [
      { label: 'West', percentage: 34.1, color: COLORS.sky },
      { label: 'East', percentage: 27.8, color: COLORS.amber },
      { label: 'Central', percentage: 22.6, color: COLORS.rose },
      { label: 'South', percentage: 15.5, color: COLORS.teal },
    ],
  },

  // Categories
  technology: {
    kpis: [
      { label: 'Total Sales', value: '$836K', change: '+24%', changeType: 'positive' },
      { label: 'Orders', value: '1,847', change: '+18%', changeType: 'positive' },
      { label: 'Avg Order', value: '$453', change: '+8%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '3.7', change: '-0.8', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Phones', value: 330, color: COLORS.primary },
      { label: 'Copiers', value: 240, color: COLORS.purple },
      { label: 'Accessories', value: 168, color: COLORS.emerald },
      { label: 'Machines', value: 98, color: COLORS.amber },
    ],
    segments: [
      { label: 'Consumer', percentage: 51.2, color: COLORS.primary },
      { label: 'Corporate', percentage: 30.8, color: COLORS.purple },
      { label: 'Home Office', percentage: 18.0, color: COLORS.emerald },
    ],
  },
  furniture: {
    kpis: [
      { label: 'Total Sales', value: '$742K', change: '+14%', changeType: 'positive' },
      { label: 'Orders', value: '1,592', change: '+9%', changeType: 'positive' },
      { label: 'Avg Order', value: '$466', change: '+3%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.3', change: '+0.2', changeType: 'negative' },
    ],
    revenueBreakdown: [
      { label: 'Chairs', value: 328, color: COLORS.primary },
      { label: 'Tables', value: 207, color: COLORS.purple },
      { label: 'Bookcases', value: 114, color: COLORS.emerald },
      { label: 'Furnishings', value: 93, color: COLORS.amber },
    ],
    segments: [
      { label: 'Consumer', percentage: 50.5, color: COLORS.primary },
      { label: 'Corporate', percentage: 30.2, color: COLORS.purple },
      { label: 'Home Office', percentage: 19.3, color: COLORS.emerald },
    ],
  },
  office_supplies: {
    kpis: [
      { label: 'Total Sales', value: '$719K', change: '+13%', changeType: 'positive' },
      { label: 'Orders', value: '1,483', change: '+11%', changeType: 'positive' },
      { label: 'Avg Order', value: '$485', change: '+6%', changeType: 'positive' },
      { label: 'Avg Ship Days', value: '4.0', change: '-0.3', changeType: 'positive' },
    ],
    revenueBreakdown: [
      { label: 'Storage', value: 224, color: COLORS.primary },
      { label: 'Appliances', value: 186, color: COLORS.purple },
      { label: 'Binders', value: 175, color: COLORS.emerald },
      { label: 'Paper', value: 134, color: COLORS.amber },
    ],
    segments: [
      { label: 'Consumer', percentage: 50.9, color: COLORS.primary },
      { label: 'Corporate', percentage: 30.1, color: COLORS.purple },
      { label: 'Home Office', percentage: 19.0, color: COLORS.emerald },
    ],
  },
};
