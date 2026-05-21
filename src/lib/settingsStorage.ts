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
            .maybeSingle();

        if (error) {
            console.error(`Error fetching setting ${key}:`, error);
            return null;
        }
        return data?.value || null;
    } catch (e) {
        console.warn(`Network error fetching setting ${key}:`, e);
        return null;
    }
};

/**
 * Fetch settings via direct REST API call, bypassing the Supabase JS client.
 * This works even when the JS client has no auth session (e.g. incognito mode)
 * because it explicitly sends the anon key as authorization.
 */
const fetchSettingsDirect = async (): Promise<Record<string, string>> => {
    try {
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.replace(/['"]/g, '').trim();
        const originalUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/['"]/g, '').trim();
        if (!anonKey || !originalUrl) return {};

        // Try proxy first, then direct URL
        const urls = [
            `${window.location.origin}/api/supabase/rest/v1/portfolio_settings?select=*`,
            `${originalUrl}/rest/v1/portfolio_settings?select=*`
        ];

        for (const url of urls) {
            try {
                const res = await fetch(url, {
                    headers: {
                        'apikey': anonKey,
                        'Authorization': `Bearer ${anonKey}`,
                        'Accept': 'application/json',
                    }
                });
                if (!res.ok) continue;
                const rows = await res.json();
                if (Array.isArray(rows) && rows.length > 0) {
                    const dict: Record<string, string> = {};
                    rows.forEach((r: any) => { if (r.key && r.value != null) dict[r.key] = r.value; });
                    return dict;
                }
            } catch { /* try next URL */ }
        }
        return {};
    } catch {
        return {};
    }
};

const SETTINGS_CACHE_KEY = 'portfolio_settings_cache';
const CACHE_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

interface CachedSettings {
    data: Record<string, string>;
    timestamp: number;
}

export const getAllSettings = async (): Promise<Record<string, string>> => {
    // 1. Try to load from localStorage cache first
    try {
        const cached = localStorage.getItem(SETTINGS_CACHE_KEY);
        if (cached) {
            const parsed: CachedSettings = JSON.parse(cached);
            if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < CACHE_EXPIRY_MS) {
                return parsed.data;
            }
        }
    } catch (e) {
        console.warn('[Theme Settings Cache] Failed to read settings cache:', e);
    }

    const fetchFromSource = async (): Promise<Record<string, string>> => {
        try {
            const { data, error } = await supabase
                .from('portfolio_settings')
                .select('*');

            if (error) {
                console.error('Error fetching all settings:', error);
            }

            const settingsDict: Record<string, string> = {};
            if (data && data.length > 0) {
                data.forEach((row: Setting) => {
                    settingsDict[row.key] = row.value;
                });
                return settingsDict;
            }

            // Supabase client returned empty — likely RLS blocking anonymous reads in incognito.
            // Fall back to direct REST API call with explicit anon key authorization.
            console.warn('[Theme] Supabase client returned empty settings, trying direct REST fallback...');
            return await fetchSettingsDirect();
        } catch (e) {
            console.warn('Network error fetching settings:', e);
            // Try direct REST as final fallback
            return await fetchSettingsDirect();
        }
    };

    const settings = await fetchFromSource();
    
    // 2. Populate cache on success
    if (Object.keys(settings).length > 0) {
        try {
            const cachePayload: CachedSettings = {
                data: settings,
                timestamp: Date.now()
            };
            localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(cachePayload));
        } catch (e) {
            console.warn('[Theme Settings Cache] Failed to write settings cache:', e);
        }
    }

    return settings;
};

export const setSetting = async (key: string, value: string): Promise<boolean> => {
    try {
        const { error } = await supabase
            .from('portfolio_settings')
            .upsert({ key, value }, { onConflict: 'key' });

        if (error) throw error;

        // Invalidate settings cache on successful write
        try {
            localStorage.removeItem(SETTINGS_CACHE_KEY);
        } catch (e) {
            console.warn('[Theme Settings Cache] Failed to clear settings cache:', e);
        }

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
            .upsert(updates, { onConflict: 'key' });

        if (error) throw error;

        // Invalidate settings cache on successful write
        try {
            localStorage.removeItem(SETTINGS_CACHE_KEY);
        } catch (e) {
            console.warn('[Theme Settings Cache] Failed to clear settings cache:', e);
        }

        return true;
    } catch (e) {
        console.error('Error updating multiple settings:', e);
        return false;
    }
};
