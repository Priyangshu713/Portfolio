const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://priyangshudutta.qzz.io/api/supabase', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwdnh0cWx5bmh3Zm1vcWtybWt3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyNDc3NzgsImV4cCI6MjA4NjgyMzc3OH0.hdR4vFFN6dn2q_StjhHFROlSHp-K420KALqEsnAVh00', {
  auth: { persistSession: false }
});
async function test() {
  const { data, error } = await supabase.from('testimonials').insert({ name: 'NodeJS', role: 'Tester', company: 'Node', content: 'Testing from nodejs supabase instance...' }).select().single();
  console.log('Data:', data);
  console.log('Error:', error);
}
test();
