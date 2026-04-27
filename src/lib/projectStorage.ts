import { Project } from '../types';
import { supabase } from './supabaseClient';

// Helper to convert DB row (snake_case) to Project interface (camelCase)
const rowToProject = (row: Record<string, unknown>): Project => ({
    id: row.id as number,
    title: row.title as string,
    description: row.description as string,
    image: (row.image as string) || '',
    tags: (row.tags as string[]) || [],
    link: (row.link as string) || '',
    github: (row.github as string) || '',
    impact: row.impact as string | undefined,
    metrics: (row.metrics as Project['metrics']) || [],
    featured: row.featured as boolean,
    badge: row.badge as string | undefined,
    isVisible: row.is_visible as boolean,
    displayOrder: (row.display_order as number) || 0,
});

// Helper to convert Project interface to DB row format
const projectToRow = (p: Partial<Omit<Project, 'id'>>) => {
    const row: Record<string, unknown> = {};
    if (p.title !== undefined) row.title = p.title;
    if (p.description !== undefined) row.description = p.description;
    if (p.image !== undefined) row.image = p.image;
    if (p.tags !== undefined) row.tags = p.tags;
    if (p.link !== undefined) row.link = p.link;
    if (p.github !== undefined) row.github = p.github;
    if (p.impact !== undefined) row.impact = p.impact;
    if (p.metrics !== undefined) row.metrics = p.metrics;
    if (p.featured !== undefined) row.featured = p.featured;
    if (p.badge !== undefined) row.badge = p.badge;
    if (p.isVisible !== undefined) row.is_visible = p.isVisible;
    if (p.displayOrder !== undefined) row.display_order = p.displayOrder;
    return row;
};

// Get all projects (admin view — requires auth session)
export const getProjects = async (): Promise<Project[]> => {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching projects:', error);
        return [];
    }
    return (data || []).map(rowToProject);
};

// Get only visible projects (for public display)
export const getVisibleProjects = async (): Promise<Project[]> => {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('is_visible', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching visible projects:', error);
        return [];
    }
    return (data || []).map(rowToProject);
};

// Get single project by ID
export const getProjectById = async (id: number): Promise<Project | undefined> => {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !data) return undefined;
    return rowToProject(data);
};

// Create new project
export const createProject = async (data: Omit<Project, 'id'>): Promise<Project> => {
    const row = projectToRow(data);
    if (row.is_visible === undefined) row.is_visible = true;

    const { data: result, error } = await supabase
        .from('projects')
        .insert(row)
        .select()
        .single();

    if (error) {
        console.error('Error creating project:', error);
        throw error;
    }
    return rowToProject(result);
};

// Update existing project
export const updateProject = async (id: number, updates: Partial<Project>): Promise<Project | null> => {
    const row = projectToRow(updates);

    const { data, error } = await supabase
        .from('projects')
        .update(row)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating project:', error);
        return null;
    }
    return rowToProject(data);
};

// Delete project
export const deleteProject = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting project:', error);
        return false;
    }
    return true;
};

// Toggle project visibility
export const toggleProjectVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase
        .from('projects')
        .update({ is_visible: isVisible })
        .eq('id', id);

    if (error) {
        console.error('Error toggling project visibility:', error);
        return false;
    }
    return true;
};

// Update project order (atomic swap/change)
export const updateProjectOrder = async (id: number, newOrder: number): Promise<boolean> => {
    const { error } = await supabase
        .from('projects')
        .update({ display_order: newOrder })
        .eq('id', id);

    if (error) {
        console.error('Error updating project order:', error);
        return false;
    }
    return true;
};

// Upload project image to Supabase Storage
export const uploadProjectImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `project-${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
        .from('project-images')
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false,
        });

    if (error) {
        console.error('Error uploading image:', error);
        throw error;
    }

    // Get the public URL
    const { data: urlData } = supabase.storage
        .from('project-images')
        .getPublicUrl(fileName);

    return urlData.publicUrl;
};
