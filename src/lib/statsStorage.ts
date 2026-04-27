import { supabase } from './supabaseClient';

// ---- Types ----
export interface AboutStat {
    id: number;
    label: string;
    value: string;
    sortOrder: number;
    isVisible: boolean;
}

// ---- Row mapper ----
const rowToStat = (row: Record<string, unknown>): AboutStat => ({
    id: row.id as number,
    label: row.label as string,
    value: row.value as string,
    sortOrder: (row.sort_order as number) || 0,
    isVisible: row.is_visible as boolean,
});

// ---- Public (visible only) ----
export const getAboutStats = async (): Promise<AboutStat[]> => {
    const { data, error } = await supabase
        .from('about_stats')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true });

    if (error) { console.error('Error fetching about stats:', error); return []; }
    return (data || []).map(rowToStat);
};

// ---- Admin (all items) ----
export const getAllAboutStats = async (): Promise<AboutStat[]> => {
    const { data, error } = await supabase
        .from('about_stats')
        .select('*')
        .order('sort_order', { ascending: true });

    if (error) { console.error('Error fetching about stats:', error); return []; }
    return (data || []).map(rowToStat);
};

// ---- CRUD ----
export const createAboutStat = async (label: string, value: string, sortOrder: number): Promise<AboutStat | null> => {
    const { data, error } = await supabase
        .from('about_stats')
        .insert({ label, value, sort_order: sortOrder, is_visible: true })
        .select()
        .single();

    if (error) { console.error('Error creating stat:', error); return null; }
    return rowToStat(data);
};

export const updateAboutStat = async (id: number, updates: { label?: string; value?: string; sortOrder?: number; isVisible?: boolean }): Promise<boolean> => {
    const row: Record<string, unknown> = {};
    if (updates.label !== undefined) row.label = updates.label;
    if (updates.value !== undefined) row.value = updates.value;
    if (updates.sortOrder !== undefined) row.sort_order = updates.sortOrder;
    if (updates.isVisible !== undefined) row.is_visible = updates.isVisible;

    const { error } = await supabase.from('about_stats').update(row).eq('id', id);
    if (error) { console.error('Error updating stat:', error); return false; }
    return true;
};

export const deleteAboutStat = async (id: number): Promise<boolean> => {
    const { error } = await supabase.from('about_stats').delete().eq('id', id);
    if (error) { console.error('Error deleting stat:', error); return false; }
    return true;
};

export const toggleStatVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase.from('about_stats').update({ is_visible: isVisible }).eq('id', id);
    if (error) { console.error('Error toggling stat visibility:', error); return false; }
    return true;
};
