import { supabase } from './supabaseClient';

// ---- Types ----
export interface SkillCategory {
    id: number;
    name: string;
    sortOrder: number;
    isVisible: boolean;
    skills: Skill[];
}

export interface Skill {
    id: number;
    categoryId: number;
    name: string;
    icon: string;
    level: number;
    sortOrder: number;
    isVisible: boolean;
}

// ---- Row mappers ----
const rowToCategory = (row: Record<string, unknown>): Omit<SkillCategory, 'skills'> => ({
    id: row.id as number,
    name: row.name as string,
    sortOrder: (row.sort_order as number) || 0,
    isVisible: row.is_visible as boolean,
});

const rowToSkill = (row: Record<string, unknown>): Skill => ({
    id: row.id as number,
    categoryId: row.category_id as number,
    name: row.name as string,
    icon: (row.icon as string) || 'code',
    level: (row.level as number) || 50,
    sortOrder: (row.sort_order as number) || 0,
    isVisible: row.is_visible as boolean,
});

// ---- Public (visible only) ----
export const getSkillCategories = async (): Promise<SkillCategory[]> => {
    const { data: cats, error: catErr } = await supabase
        .from('skill_categories')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true });

    if (catErr || !cats) { console.error('Error fetching skill categories:', catErr); return []; }

    const { data: skills, error: skillErr } = await supabase
        .from('skills')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true });

    if (skillErr) console.error('Error fetching skills:', skillErr);

    const skillList = (skills || []).map(rowToSkill);

    return cats.map(c => ({
        ...rowToCategory(c),
        skills: skillList.filter(s => s.categoryId === (c.id as number)),
    }));
};

// ---- Admin (all items) ----
export const getAllSkillCategories = async (): Promise<SkillCategory[]> => {
    const { data: cats, error: catErr } = await supabase
        .from('skill_categories')
        .select('*')
        .order('sort_order', { ascending: true });

    if (catErr || !cats) { console.error('Error fetching skill categories:', catErr); return []; }

    const { data: skills, error: skillErr } = await supabase
        .from('skills')
        .select('*')
        .order('sort_order', { ascending: true });

    if (skillErr) console.error('Error fetching skills:', skillErr);

    const skillList = (skills || []).map(rowToSkill);

    return cats.map(c => ({
        ...rowToCategory(c),
        skills: skillList.filter(s => s.categoryId === (c.id as number)),
    }));
};

// ---- Category CRUD ----
export const createCategory = async (name: string, sortOrder: number): Promise<SkillCategory | null> => {
    const { data, error } = await supabase
        .from('skill_categories')
        .insert({ name, sort_order: sortOrder, is_visible: true })
        .select()
        .single();
    if (error) { console.error('Error creating category:', error); return null; }
    return { ...rowToCategory(data), skills: [] };
};

export const updateCategory = async (id: number, updates: { name?: string; sortOrder?: number; isVisible?: boolean }): Promise<boolean> => {
    const row: Record<string, unknown> = {};
    if (updates.name !== undefined) row.name = updates.name;
    if (updates.sortOrder !== undefined) row.sort_order = updates.sortOrder;
    if (updates.isVisible !== undefined) row.is_visible = updates.isVisible;

    const { error } = await supabase.from('skill_categories').update(row).eq('id', id);
    if (error) { console.error('Error updating category:', error); return false; }
    return true;
};

export const deleteCategory = async (id: number): Promise<boolean> => {
    const { error } = await supabase.from('skill_categories').delete().eq('id', id);
    if (error) { console.error('Error deleting category:', error); return false; }
    return true;
};

// ---- Skill CRUD ----
export const createSkill = async (skill: Omit<Skill, 'id'>): Promise<Skill | null> => {
    const { data, error } = await supabase
        .from('skills')
        .insert({
            category_id: skill.categoryId,
            name: skill.name,
            icon: skill.icon,
            level: skill.level,
            sort_order: skill.sortOrder,
            is_visible: skill.isVisible,
        })
        .select()
        .single();
    if (error) { console.error('Error creating skill:', error); return null; }
    return rowToSkill(data);
};

export const updateSkill = async (id: number, updates: Partial<Skill>): Promise<boolean> => {
    const row: Record<string, unknown> = {};
    if (updates.categoryId !== undefined) row.category_id = updates.categoryId;
    if (updates.name !== undefined) row.name = updates.name;
    if (updates.icon !== undefined) row.icon = updates.icon;
    if (updates.level !== undefined) row.level = updates.level;
    if (updates.sortOrder !== undefined) row.sort_order = updates.sortOrder;
    if (updates.isVisible !== undefined) row.is_visible = updates.isVisible;

    const { error } = await supabase.from('skills').update(row).eq('id', id);
    if (error) { console.error('Error updating skill:', error); return false; }
    return true;
};

export const deleteSkill = async (id: number): Promise<boolean> => {
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) { console.error('Error deleting skill:', error); return false; }
    return true;
};

export const toggleSkillVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase.from('skills').update({ is_visible: isVisible }).eq('id', id);
    if (error) { console.error('Error toggling skill visibility:', error); return false; }
    return true;
};

export const toggleCategoryVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase.from('skill_categories').update({ is_visible: isVisible }).eq('id', id);
    if (error) { console.error('Error toggling category visibility:', error); return false; }
    return true;
};
