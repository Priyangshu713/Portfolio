import { supabase } from './supabaseClient';

// ---- Types ----
export interface ResearchFigure {
    image: string;
    caption: string;
}

export interface ResearchPaper {
    id: number;
    title: string;
    journal: string;
    status: 'under_review' | 'published' | 'in_progress';
    abstract: string;
    authors: string[];
    year: number;
    figures: ResearchFigure[];
    link?: string;
    doi?: string;
    pdfDownload?: string;
    problemStatement: string;
    keyContribution: string;
    impact: string;
    tags: string[];
    datasetSize?: string;
    sortOrder: number;
    isVisible: boolean;
}

// ---- Row mappers ----
const rowToPaper = (row: Record<string, unknown>): ResearchPaper => ({
    id: row.id as number,
    title: row.title as string,
    journal: row.journal as string,
    status: row.status as ResearchPaper['status'],
    abstract: (row.abstract as string) || '',
    authors: (row.authors as string[]) || [],
    year: (row.year as number) || 2025,
    figures: (row.figures as ResearchFigure[]) || [],
    link: row.link as string | undefined,
    doi: row.doi as string | undefined,
    pdfDownload: row.pdf_download as string | undefined,
    problemStatement: (row.problem_statement as string) || '',
    keyContribution: (row.key_contribution as string) || '',
    impact: (row.impact as string) || '',
    tags: (row.tags as string[]) || [],
    datasetSize: row.dataset_size as string | undefined,
    sortOrder: (row.sort_order as number) || 0,
    isVisible: row.is_visible as boolean,
});

const paperToRow = (paper: Partial<Omit<ResearchPaper, 'id'>>) => {
    const row: Record<string, unknown> = {};
    if (paper.title !== undefined) row.title = paper.title;
    if (paper.journal !== undefined) row.journal = paper.journal;
    if (paper.status !== undefined) row.status = paper.status;
    if (paper.abstract !== undefined) row.abstract = paper.abstract;
    if (paper.authors !== undefined) row.authors = paper.authors;
    if (paper.year !== undefined) row.year = paper.year;
    if (paper.figures !== undefined) row.figures = paper.figures;
    if (paper.link !== undefined) row.link = paper.link || null;
    if (paper.doi !== undefined) row.doi = paper.doi || null;
    if (paper.pdfDownload !== undefined) row.pdf_download = paper.pdfDownload || null;
    if (paper.problemStatement !== undefined) row.problem_statement = paper.problemStatement;
    if (paper.keyContribution !== undefined) row.key_contribution = paper.keyContribution;
    if (paper.impact !== undefined) row.impact = paper.impact;
    if (paper.tags !== undefined) row.tags = paper.tags;
    if (paper.datasetSize !== undefined) row.dataset_size = paper.datasetSize || null;
    if (paper.sortOrder !== undefined) row.sort_order = paper.sortOrder;
    if (paper.isVisible !== undefined) row.is_visible = paper.isVisible;
    return row;
};

// ---- Public (visible only) ----
export const getResearchPapers = async (): Promise<ResearchPaper[]> => {
    const { data, error } = await supabase
        .from('research_papers')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true });

    if (error) { console.error('Error fetching research papers:', error); return []; }
    return (data || []).map(rowToPaper);
};

// ---- Admin (all items) ----
export const getAllResearchPapers = async (): Promise<ResearchPaper[]> => {
    const { data, error } = await supabase
        .from('research_papers')
        .select('*')
        .order('sort_order', { ascending: true });

    if (error) { console.error('Error fetching research papers:', error); return []; }
    return (data || []).map(rowToPaper);
};

// ---- CRUD ----
export const getResearchPaperById = async (id: number): Promise<ResearchPaper | null> => {
    const { data, error } = await supabase
        .from('research_papers')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !data) return null;
    return rowToPaper(data);
};

export const createResearchPaper = async (paper: Omit<ResearchPaper, 'id'>): Promise<ResearchPaper | null> => {
    const row = paperToRow(paper);
    const { data, error } = await supabase
        .from('research_papers')
        .insert(row)
        .select()
        .single();

    if (error) { console.error('Error creating research paper:', error); return null; }
    return rowToPaper(data);
};

export const updateResearchPaper = async (id: number, updates: Partial<ResearchPaper>): Promise<boolean> => {
    const row = paperToRow(updates);
    const { error } = await supabase
        .from('research_papers')
        .update(row)
        .eq('id', id);

    if (error) { console.error('Error updating research paper:', error); return false; }
    return true;
};

export const deleteResearchPaper = async (id: number): Promise<boolean> => {
    const { error } = await supabase.from('research_papers').delete().eq('id', id);
    if (error) { console.error('Error deleting research paper:', error); return false; }
    return true;
};

export const toggleResearchPaperVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase
        .from('research_papers')
        .update({ is_visible: isVisible })
        .eq('id', id);

    if (error) { console.error('Error toggling research paper visibility:', error); return false; }
    return true;
};

// Upload research figure image to Supabase Storage
export const uploadResearchFigure = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `fig-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

    const { error } = await supabase.storage
        .from('research-figures')
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false,
        });

    if (error) throw new Error(`Upload failed: ${error.message}`);

    const { data: urlData } = supabase.storage
        .from('research-figures')
        .getPublicUrl(fileName);

    return urlData.publicUrl;
};
