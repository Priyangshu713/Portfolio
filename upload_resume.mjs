import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function uploadResume() {
  try {
    console.log("Authenticating...");
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: 'priyangshu713@gmail.com',
        password: 'priyangshu713',
    });
    
    if (authError) throw authError;

    const filePath = path.join(__dirname, 'public', 'asset', 'Resume.pdf');
    const fileBuffer = fs.readFileSync(filePath);
    
    console.log("Uploading file to 'resumes' bucket...");
    const { data, error } = await supabase.storage
      .from('resumes')
      .upload('Priyangshu_resume.pdf', fileBuffer, {
        upsert: true,
        contentType: 'application/pdf',
      });
      
    if (error) {
      throw error;
    }
    
    console.log("Upload successful:", data);
    
    const { data: publicData } = supabase.storage
      .from('resumes')
      .getPublicUrl('Priyangshu_resume.pdf');
      
    const url = publicData.publicUrl;
    console.log("Public URL:", url);
    
    const cacheBustedUrl = `${url}?t=${new Date().getTime()}`;
    
    console.log("Updating settings table with key 'resume_url'...");
    const { error: dbError } = await supabase
        .from('settings')
        .upsert({ 
            key: 'resume_url', 
            value: cacheBustedUrl, 
            updated_at: new Date().toISOString() 
        }, { onConflict: 'key' });
        
    if (dbError) {
        throw dbError;
    }
    console.log("Successfully updated site settings!");
  } catch (err) {
    console.error("Error during process:", err);
  }
}

uploadResume();
