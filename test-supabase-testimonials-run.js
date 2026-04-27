import { createClient } from '@supabase/supabase-js';

// Get env vars directly for the test script
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://ppvxtqlynhwfmoqkrmkw.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwdnh0cWx5bmh3Zm1vcWtybWt3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyNDc3NzgsImV4cCI6MjA4NjgyMzc3OH0.hdR4vFFN6dn2q_StjhHFROlSHp-K420KALqEsnAVh00';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testInsert() {
    console.log('Testing insert to testimonials table...');
    const { data, error } = await supabase.from('testimonials').insert({
        name: 'Test Name',
        role: 'Test Role',
        company: 'Test Company',
        content: 'This is a test testimonial content of sufficient length.',
        rating: 5,
        is_visible: false
    });
    
    if (error) {
        console.error('ERROR RESPONSE:', JSON.stringify(error, null, 2));
    } else {
        console.log('SUCCESS:', data);
    }
}

testInsert();
