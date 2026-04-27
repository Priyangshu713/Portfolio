import { Blog } from '../types';
import { supabase } from './supabaseClient';

// Helper to convert DB row (snake_case) to Blog interface (camelCase)
const rowToBlog = (row: Record<string, unknown>): Blog => ({
    id: row.id as number,
    title: row.title as string,
    excerpt: row.excerpt as string,
    contentSections: (row.content_sections as Blog['contentSections']) || [],
    coverImage: (row.cover_image as string) || '',
    category: (row.category as string) || '',
    tags: (row.tags as string[]) || [],
    publishedAt: row.published_at as string,
    readTime: (row.read_time as number) || 5,
    externalUrl: row.external_url as string | undefined,
    featured: row.featured as boolean,
    isVisible: row.is_visible as boolean,
    displayOrder: (row.display_order as number) || 0,
    author: (row.author as Blog['author']) || { name: '', avatar: '', bio: '' },
});

// Helper to convert Blog interface to DB row format
const blogToRow = (blog: Partial<Omit<Blog, 'id'>>) => {
    const row: Record<string, unknown> = {};
    if (blog.title !== undefined) row.title = blog.title;
    if (blog.excerpt !== undefined) row.excerpt = blog.excerpt;
    if (blog.contentSections !== undefined) row.content_sections = blog.contentSections;
    if (blog.coverImage !== undefined) row.cover_image = blog.coverImage;
    if (blog.category !== undefined) row.category = blog.category;
    if (blog.tags !== undefined) row.tags = blog.tags;
    if (blog.publishedAt !== undefined) row.published_at = blog.publishedAt;
    if (blog.readTime !== undefined) row.read_time = blog.readTime;
    if (blog.externalUrl !== undefined) row.external_url = blog.externalUrl;
    if (blog.featured !== undefined) row.featured = blog.featured;
    if (blog.isVisible !== undefined) row.is_visible = blog.isVisible;
    if (blog.displayOrder !== undefined) row.display_order = blog.displayOrder;
    if (blog.author !== undefined) row.author = blog.author;
    return row;
};

// Get all blogs (for admin — requires auth session to see hidden ones)
export const getBlogs = async (_forceRefresh = false): Promise<Blog[]> => {
    const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .order('display_order', { ascending: true })
        .order('published_at', { ascending: false });

    if (error) {
        console.error('Error fetching blogs:', error);
        return [];
    }
    return (data || []).map(rowToBlog);
};

// Get single blog by ID
export const getBlogById = async (id: number): Promise<Blog | undefined> => {
    const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !data) return undefined;
    return rowToBlog(data);
};

// Get only visible blogs (for public display)
export const getVisibleBlogs = async (): Promise<Blog[]> => {
    const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('is_visible', true)
        .order('display_order', { ascending: true })
        .order('published_at', { ascending: false });

    if (error) {
        console.error('Error fetching visible blogs:', error);
        return [];
    }
    return (data || []).map(rowToBlog);
};

// Create new blog
export const createBlog = async (blogData: Omit<Blog, 'id'>): Promise<Blog> => {
    const row = blogToRow(blogData);
    if (!row.published_at) row.published_at = new Date().toISOString().split('T')[0];
    if (row.is_visible === undefined) row.is_visible = true;

    const { data, error } = await supabase
        .from('blogs')
        .insert(row)
        .select()
        .single();

    if (error) {
        console.error('Error creating blog:', error);
        throw error;
    }
    return rowToBlog(data);
};

// Update existing blog
export const updateBlog = async (id: number, updates: Partial<Blog>): Promise<Blog | null> => {
    const row = blogToRow(updates);

    const { data, error } = await supabase
        .from('blogs')
        .update(row)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating blog:', error);
        return null;
    }
    return rowToBlog(data);
};

// Delete blog
export const deleteBlog = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('blogs')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting blog:', error);
        return false;
    }
    return true;
};

// Toggle blog visibility
export const toggleBlogVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase
        .from('blogs')
        .update({ is_visible: isVisible })
        .eq('id', id);

    if (error) {
        console.error('Error toggling blog visibility:', error);
        return false;
    }
    return true;
};

// Update blog order
export const updateBlogOrder = async (id: number, newOrder: number): Promise<boolean> => {
    const { error } = await supabase
        .from('blogs')
        .update({ display_order: newOrder })
        .eq('id', id);

    if (error) {
        console.error('Error updating blog order:', error);
        return false;
    }
    return true;
};

// Export/Import utilities for backup
export const exportBlogs = async (): Promise<string> => {
    const blogs = await getBlogs();
    return JSON.stringify(blogs, null, 2);
};

export const importBlogs = async (jsonData: string): Promise<boolean> => {
    try {
        const blogs = JSON.parse(jsonData) as Omit<Blog, 'id'>[];
        for (const blog of blogs) {
            await createBlog(blog);
        }
        return true;
    } catch {
        return false;
    }
};
