import { supabase } from './supabaseClient';

export interface Message {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

// Get all messages (admin view — requires auth session)
export const getMessages = async (): Promise<Message[]> => {
    try {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching messages:', error);
            return [];
        }
        return data as Message[];
    } catch (e) {
        // Catch network errors entirely so they don't break the app (e.g. AbortError)
        console.warn('Network or abort error during fetch:', e);
        return [];
    }
};

// Create new message (public insert)
export const createMessage = async (data: Omit<Message, 'id' | 'is_read' | 'created_at'>): Promise<boolean> => {
    try {
        // 1. Save to Supabase
        const { error } = await supabase
            .from('messages')
            .insert([{
                ...data,
                is_read: false
            }]);

        if (error) {
            console.error('Error creating message:', error);
            throw error;
        }

        // 2. Trigger Email Notification (Serverless Function)
        try {
            await fetch('/api/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
        } catch (emailError) {
            console.error('Failed to send email notification (but message was saved):', emailError);
        }

        return true;
    } catch (e) {
        console.error('Network error creating message:', e);
        throw e;
    }
};

// Mark message as read
export const markMessageAsRead = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('id', id);

    if (error) {
        console.error('Error marking message as read:', error);
        return false;
    }
    return true;
};

// Mark message as unread
export const markMessageAsUnread = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('messages')
        .update({ is_read: false })
        .eq('id', id);

    if (error) {
        console.error('Error marking message as unread:', error);
        return false;
    }
    return true;
};

// Delete message
export const deleteMessage = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting message:', error);
        return false;
    }
    return true;
};
