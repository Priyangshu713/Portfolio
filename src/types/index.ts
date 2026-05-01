export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  link: string;
  github: string;
  impact?: string;
  metrics?: ProjectMetric[];
  featured?: boolean;
  badge?: string; // Special label like "🔥 HOT", "NEW", etc.
  isVisible?: boolean; // Controls visibility on public portfolio (defaults to true)
  displayOrder?: number; // Custom ordering index for the admin panel
  caseStudySlug?: string; // Links to a deep-dive case study page at /case-study/:slug
}

export interface Skill {
  name: string;
  icon: string;
  level: number;
}

export interface SkillCategory {
  name: string;
  skills: Skill[];
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

// Contact form types
export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface ContactSubmission {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  ipAddress?: string;
  userAgent?: string;
  status: 'pending' | 'sent' | 'failed';
  createdAt: string;
  updatedAt?: string;
}

export interface PaginationData {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface SubmissionsResponse {
  submissions: ContactSubmission[];
  pagination: PaginationData;
}

export interface BlogContentSection {
  id?: string; // Stable unique ID for drag-reorder
  type: 'text' | 'image' | 'heading' | 'quote';
  content: string;
  caption?: string; // For images
}

export interface BlogAuthor {
  name: string;
  avatar: string;
  bio: string;
}

export interface Blog {
  id: number;
  title: string;
  excerpt: string;
  contentSections: BlogContentSection[];
  coverImage: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime: number;
  externalUrl?: string;
  featured?: boolean;
  isVisible?: boolean; // Controls visibility on public portfolio (defaults to true)
  displayOrder?: number; // Custom ordering index for the admin panel
  author: BlogAuthor;
}

declare global {
  interface Window {
    grecaptcha?: {
      ready: () => Promise<void>;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}
