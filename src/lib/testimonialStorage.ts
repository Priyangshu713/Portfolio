import { Testimonial } from '../data/testimonials';
import { supabase } from './supabaseClient';

// Helper to convert DB row (snake_case) to Testimonial interface
const rowToTestimonial = (row: Record<string, unknown>): Testimonial => ({
    id: row.id as number,
    name: row.name as string,
    role: row.role as string,
    company: row.company as string,
    image: row.image as string | undefined,
    content: row.content as string,
    rating: row.rating as number | undefined,
    linkedIn: row.linkedin as string | undefined,
    relationship: row.relationship as string | undefined,
    featured: row.featured as boolean | undefined,
    isVisible: row.is_visible as boolean | undefined,
    companyLogo: row.company_logo as string | undefined,
    companyLogoOpacity: row.company_logo_opacity as number | undefined,
});

// Helper to convert Testimonial to DB row format
const testimonialToRow = (t: Partial<Omit<Testimonial, 'id'>>) => {
    const row: Record<string, unknown> = {};
    if (t.name !== undefined) row.name = t.name;
    if (t.role !== undefined) row.role = t.role;
    if (t.company !== undefined) row.company = t.company;
    if (t.image !== undefined) row.image = t.image;
    if (t.content !== undefined) row.content = t.content;
    if (t.rating !== undefined) row.rating = t.rating;
    if (t.linkedIn !== undefined) row.linkedin = t.linkedIn;
    if (t.relationship !== undefined) row.relationship = t.relationship;
    if (t.featured !== undefined) row.featured = t.featured;
    if (t.isVisible !== undefined) row.is_visible = t.isVisible;
    if (t.companyLogo !== undefined) row.company_logo = t.companyLogo;
    if (t.companyLogoOpacity !== undefined) row.company_logo_opacity = t.companyLogoOpacity;
    return row;
};

// Get all testimonials (admin view — requires auth session)
export const getTestimonials = async (): Promise<Testimonial[]> => {
    const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching testimonials:', error);
        return [];
    }
    return (data || []).map(rowToTestimonial);
};

// Get only visible testimonials (for public display)
export const getVisibleTestimonials = async (): Promise<Testimonial[]> => {
    const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_visible', true)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching visible testimonials:', error);
        return [];
    }
    return (data || []).map(rowToTestimonial);
};

// Get single testimonial by ID
export const getTestimonialById = async (id: number): Promise<Testimonial | undefined> => {
    const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !data) return undefined;
    return rowToTestimonial(data);
};

// Create new testimonial
export const createTestimonial = async (data: Omit<Testimonial, 'id'>): Promise<Testimonial> => {
    const row = testimonialToRow(data);
    if (row.is_visible === undefined) row.is_visible = true;

    const { error } = await supabase
        .from('testimonials')
        .insert(row);

    if (error) {
        console.error('Error creating testimonial:', error);
        throw error;
    }
    
    // We don't use .select() on insert because selecting a hidden (is_visible=false) row 
    // violates the public SELECT RLS policy and throws an error in PostgREST.
    // The frontend doesn't need the DB-generated ID or timestamps for the success state anyway.
    return { ...data, id: Date.now() } as Testimonial;
};

// Update existing testimonial
export const updateTestimonial = async (id: number, updates: Partial<Testimonial>): Promise<Testimonial | null> => {
    const row = testimonialToRow(updates);

    const { data, error } = await supabase
        .from('testimonials')
        .update(row)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating testimonial:', error);
        return null;
    }
    return rowToTestimonial(data);
};

// Delete testimonial
export const deleteTestimonial = async (id: number): Promise<boolean> => {
    const { error } = await supabase
        .from('testimonials')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting testimonial:', error);
        return false;
    }
    return true;
};

// Toggle testimonial visibility
export const toggleTestimonialVisibility = async (id: number, isVisible: boolean): Promise<boolean> => {
    const { error } = await supabase
        .from('testimonials')
        .update({ is_visible: isVisible })
        .eq('id', id);

    if (error) {
        console.error('Error toggling testimonial visibility:', error);
        return false;
    }
    return true;
};
