// src/lib/supabase.ts
import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';

// Secure, native storage (works on Expo)
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Database } from '@/types/supabase';

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://gvbvckbegdlategjqwgh.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2YnZja2JlZ2RsYXRlZ2pxd2doIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1ODM1MTIsImV4cCI6MjA3MTE1OTUxMn0.zHgk79n-OwTjqfrXQKhPws7lXeDFRZXBR3uXVVBYDFU';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,                 // <-- use AsyncStorage
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,             // native
    flowType: 'pkce',                      // native-friendly
  },
});

export const handleSupabaseError = (error: any) => {
  console.error('Supabase error:', error);
  return error?.message || error?.error_description || 'An unexpected error occurred';
};