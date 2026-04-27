import { supabase } from './supabaseClient';

export interface Setting {
    key: string;
    value: string;
}

export const getSetting = async (key: string): Promise<string | null> => {
    try {
        const { data, error } = await supabase
            .from('portfolio_settings')
            .select('value')
            .eq('key', key)
            .single();

        if (error) {
            // If strictly not found, it's not a real error, just return null
            if (error.code === 'PGRST116') return null;
            console.error(`Error fetching setting ${key}:`, error);
            return null;
        }
        return data?.value || null;
    } catch (e) {
        console.warn(`Network error fetching setting ${key}:`, e);
        return null;
    }
};

export const getAllSettings = async (): Promise<Record<string, string>> => {
    try {
        const { data, error } = await supabase
            .from('portfolio_settings')
            .select('*');

        if (error) {
            console.error('Error fetching all settings:', error);
            return {};
        }

        const settingsDict: Record<string, string> = {};
        if (data) {
            data.forEach((row: Setting) => {
                settingsDict[row.key] = row.value;
            });
        }
        return settingsDict;
    } catch (e) {
        console.warn('Network error fetching settings:', e);
        return {};
    }
};

export const setSetting = async (key: string, value: string): Promise<boolean> => {
    try {
        const { error } = await supabase
            .from('portfolio_settings')
            .upsert({ key, value });

        if (error) throw error;
        return true;
    } catch (e) {
        console.error(`Error saving setting ${key}:`, e);
        return false;
    }
};

export const updateMultipleSettings = async (settings: Record<string, string>): Promise<boolean> => {
    try {
        const updates = Object.entries(settings).map(([key, value]) => ({ key, value }));
        
        const { error } = await supabase
            .from('portfolio_settings')
            .upsert(updates);

        if (error) throw error;
        return true;
    } catch (e) {
        console.error('Error updating multiple settings:', e);
        return false;
    }
};
