import { supabase } from './supabaseClient';

export interface HeroStat {
    id: number;
    label: string;
    value: string;
    suffix: string;
    icon: string;
    is_live_counter: boolean;
    order_index: number;
}

export const getStats = async (): Promise<HeroStat[]> => {
    try {
        const { data, error } = await supabase
            .from('hero_stats')
            .select('*')
            .order('order_index', { ascending: true });

        if (error) {
            console.error('Error fetching hero stats:', error);
            return [];
        }
        return data as HeroStat[];
    } catch (e) {
        console.warn('Network or abort error during fetch:', e);
        return [];
    }
};

export const createStat = async (stat: Omit<HeroStat, 'id'>): Promise<HeroStat | null> => {
    try {
        const { data, error } = await supabase
            .from('hero_stats')
            .insert([stat])
            .select()
            .single();

        if (error) throw error;
        return data as HeroStat;
    } catch (e) {
        console.error('Error creating stat:', e);
        throw e;
    }
};

export const updateStat = async (id: number, stat: Partial<Omit<HeroStat, 'id'>>): Promise<HeroStat | null> => {
    try {
        const { data, error } = await supabase
            .from('hero_stats')
            .update(stat)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as HeroStat;
    } catch (e) {
        console.error('Error updating stat:', e);
        throw e;
    }
};

export const deleteStat = async (id: number): Promise<boolean> => {
    try {
        const { error } = await supabase
            .from('hero_stats')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    } catch (e) {
        console.error('Error deleting stat:', e);
        return false;
    }
};

export const updateStatOrder = async (updates: { id: number; order_index: number }[]): Promise<boolean> => {
    try {
        // Supabase Upsert for batch updates
        const { error } = await supabase
            .from('hero_stats')
            .upsert(updates.map(u => ({ id: u.id, order_index: u.order_index })));

        if (error) throw error;
        return true;
    } catch (e) {
        console.error('Error updating stat orders:', e);
        return false;
    }
};

export const incrementLiveCounter = async (id: number): Promise<void> => {
    try {
        // We use an RPC call if we had one, but standard Supabase REST doesn't support increments easily without RPC.
        // A simple way is to fetch current, then increment. Though subject to race conditions, it's fine for a loose page counter.
        // A better approach is to use an RPC function, but since I can't easily instruct the user to create an RPC function via SQL,
        // we'll just read and write. But wait! I CAN instruct the user to create an RPC function.
        // I will write the RPC instruction in the SQL snippet later.
        
        const { error } = await supabase.rpc('increment_stat_counter', { stat_id: id });
        
        if (error) {
            console.error('Failed to run RPC increment, falling back to manual fetch', error);
            // Fallback strategy if RPC is missing
            const { data } = await supabase.from('hero_stats').select('value').eq('id', id).single();
            if (data && data.value) {
                const currentVal = parseInt(data.value, 10);
                if (!isNaN(currentVal)) {
                    await supabase.from('hero_stats').update({ value: (currentVal + 1).toString() }).eq('id', id);
                }
            }
        }
    } catch (e) {
        console.error('Error incrementing counter:', e);
    }
};
