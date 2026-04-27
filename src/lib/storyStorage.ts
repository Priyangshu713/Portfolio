import { supabase } from './supabaseClient';

export interface StoryItem {
    id: number;
    type: 'journey' | 'course' | 'achievement';
    title: string;
    subtitle: string;     // company or platform
    year: string;
    description: string;
    icon: 'book' | 'award' | 'graduation';
    certificate?: string; // URL or 'pending'
    sortOrder: number;
    isVisible: boolean;
    createdAt: string;
}

// DB row → app object
const rowToItem = (row: Record<string, unknown>): StoryItem => ({
    id: row.id as number,
    type: row.type as StoryItem['type'],
    title: row.title as string,
    subtitle: row.subtitle as string,
    year: row.year as string,
    description: row.description as string,
    icon: row.icon as StoryItem['icon'],
    certificate: (row.certificate as string) || undefined,
    sortOrder: row.sort_order as number,
    isVisible: row.is_visible as boolean,
    createdAt: row.created_at as string,
});

// App object → DB row
const itemToRow = (item: Partial<StoryItem>) => {
    const row: Record<string, unknown> = {};
    if (item.type !== undefined) row.type = item.type;
    if (item.title !== undefined) row.title = item.title;
    if (item.subtitle !== undefined) row.subtitle = item.subtitle;
    if (item.year !== undefined) row.year = item.year;
    if (item.description !== undefined) row.description = item.description;
    if (item.icon !== undefined) row.icon = item.icon;
    if (item.certificate !== undefined) row.certificate = item.certificate || null;
    if (item.sortOrder !== undefined) row.sort_order = item.sortOrder;
    if (item.isVisible !== undefined) row.is_visible = item.isVisible;
    return row;
};

// Get items for public display — only visible items
export const getStoryItems = async (type?: StoryItem['type']): Promise<StoryItem[]> => {
    let query = supabase
        .from('story_items')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

    if (type) {
        query = query.eq('type', type);
    }

    const { data, error } = await query;
    if (error) { console.error('Error fetching story items:', error); return []; }
    return (data || []).map(rowToItem);
};

// Get all items (for admin — includes hidden items)
export const getAllStoryItems = async (type?: StoryItem['type']): Promise<StoryItem[]> => {
    let query = supabase
        .from('story_items')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

    if (type) {
        query = query.eq('type', type);
    }

    const { data, error } = await query;
    if (error) { console.error('Error fetching all story items:', error); return []; }
    return (data || []).map(rowToItem);
};

// Get single item by ID
export const getStoryItemById = async (id: number): Promise<StoryItem | null> => {
    const { data, error } = await supabase
        .from('story_items')
        .select('*')
        .eq('id', id)
        .single();
    if (error || !data) return null;
    return rowToItem(data);
};

// Create new item
export const createStoryItem = async (item: Omit<StoryItem, 'id' | 'createdAt'>): Promise<StoryItem | null> => {
    const { data, error } = await supabase
        .from('story_items')
        .insert(itemToRow(item))
        .select()
        .single();
    if (error) { console.error('Error creating story item:', error); return null; }
    return rowToItem(data);
};

// Update item
export const updateStoryItem = async (id: number, updates: Partial<StoryItem>): Promise<boolean> => {
    const { error } = await supabase
        .from('story_items')
        .update(itemToRow(updates))
        .eq('id', id);
    if (error) { console.error('Error updating story item:', error); return false; }
    return true;
};

// Delete item
export const deleteStoryItem = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('story_items')
        .delete()
        .eq('id', id);
    if (error) { console.error('Error deleting story item:', error); return false; }
    return true;
};

// Toggle visibility
export const toggleStoryItemVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase
        .from('story_items')
        .update({ is_visible: isVisible })
        .eq('id', id);

    if (error) {
        console.error('Error toggling story item visibility:', error);
        return false;
    }
    return true;
};

// Upload certificate image to Supabase Storage
export const uploadCertificateImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `cert-${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
        .from('certificate-images')
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false,
        });

    if (error) throw new Error(`Upload failed: ${error.message}`);

    const { data: urlData } = supabase.storage
        .from('certificate-images')
        .getPublicUrl(fileName);

    return urlData.publicUrl;
};
