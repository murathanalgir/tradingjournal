// src/lib/supabase.ts
import { createBrowserClient } from '@supabase/ssr';
import { Database } from '@/types/database.types'; // Yeni eklediğimiz tip dosyası

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client'a <Database> generic tipini ekledik
export const supabase = createBrowserClient<Database>(supabaseUrl, supabaseKey);