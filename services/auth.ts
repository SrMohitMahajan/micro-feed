import { supabase, handleSupabaseError } from '@/lib/supabase';
import { User } from '@/types';
import { makeRedirectUri } from 'expo-auth-session';

// Use environment variable for redirect URL, fallback to development URL
const redirectTo = process.env.EXPO_PUBLIC_AUTH_REDIRECT_URL || 
  (__DEV__ ? 'exp://192.168.1.9:8081' : 'micro-feed://')

export const authService = {
  async signInWithEmail(email: string) {
    try {
      console.log('Attempting to send magic link to:', email);
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: redirectTo
        },
      });

      if (error) {
        console.error('Supabase magic link error:', error);
        throw error;
      }
      console.log('Magic link sent successfully');
      return { success: true };
    } catch (error) {
      console.error('Auth service error:', error);
      return { success: false, error: handleSupabaseError(error) };
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: handleSupabaseError(error) };
    }
  },

  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        // Don't throw for session missing errors - this is expected when not logged in
        if (error.message?.includes('Auth session missing')) {
          return { user: null, error: null };
        }
        throw error;
      }
      return { user, error: null };
    } catch (error) {
      return { user: null, error: handleSupabaseError(error) };
    }
  },

  async getProfile(userId: string): Promise<{ profile: User | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { profile: data, error: null };
    } catch (error) {
      return { profile: null, error: handleSupabaseError(error) };
    }
  },

  async createProfile(userId: string, username: string): Promise<{ profile: User | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert({ id: userId, username })
        .select()
        .single();

      if (error) throw error;
      return { profile: data, error: null };
    } catch (error) {
      return { profile: null, error: handleSupabaseError(error) };
    }
  },

  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
