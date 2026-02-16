
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.1';

// Project Credentials
const supabaseUrl = 'https://llobhjuadfgekcdccpbs.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxsb2JoanVhZGZnZWtjZGNjcGJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExNDE4NTksImV4cCI6MjA4NjcxNzg1OX0.i9Sdg8twOAoF_4zbpDi9d7dG9JFCFY1_jY-jiiYGGD4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
