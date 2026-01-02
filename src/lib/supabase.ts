// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database.types'; // Yeni eklediğimiz tip dosyası

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client'a <Database> generic tipini ekledik
export const supabase = createClient<Database>(supabaseUrl, supabaseKey);