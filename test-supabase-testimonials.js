import { createClient } from '@supabase/supabase-js';

// Get env vars directly for the test script
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL_HERE';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY_HERE';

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
