import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://zfvstgeronhurqhdfvna.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdnN0Z2Vyb25odXJxaGRmdm5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2Mjk4MzQsImV4cCI6MjA5NjIwNTgzNH0.6U0it6LPazCzO9GJxqjf1PxFHUBkEmJSlelv3Eoe_6E';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
