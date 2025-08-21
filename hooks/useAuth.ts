import { useState, useEffect, useRef } from 'react';
import { authService } from '@/services/auth';
import type { User as ProfileUser, AuthState } from '@/types';
import { router } from 'expo-router';

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Prevent duplicate profile creation
  const creatingRef = useRef(false);

  const loadProfile = async (authUserId: string, fallbackEmail?: string | null) => {
    console.log('Loading profile for user:', authUserId);
    
    // Skip profile loading for now - just authenticate the user
    const username = fallbackEmail?.split('@')[0] || 'user';
    setState({
      user: { id: authUserId, username, created_at: new Date().toISOString() } as ProfileUser,
      isLoading: false,
      isAuthenticated: true,
    });
    console.log('User authenticated with fallback profile');
  };

  useEffect(() => {
    // Simplified initial user loading
    (async () => {
      try {
        const { user } = await authService.getCurrentUser();
        if (user) {
          console.log('Initial user found:', user.id);
          await loadProfile(user.id, user.email);
        } else {
          console.log('No initial user found');
          setState({ user: null, isLoading: false, isAuthenticated: false });
        }
      } catch (error) {
        console.error('Error getting initial user:', error);
        setState({ user: null, isLoading: false, isAuthenticated: false });
      }
    })();

         // Listen for auth events
     const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
       console.log('Auth state changed:', event, session?.user?.id);
       
       if (event === 'SIGNED_IN' && session?.user) {
         console.log('User signed in, loading profile...');
         await loadProfile(session.user.id, session.user.email);
         return;
       }

       if (event === 'SIGNED_OUT') {
         console.log('User signed out');
         setState({ user: null, isLoading: false, isAuthenticated: false });
         return;
       }

       // Handle other auth events
       if (session?.user) {
         console.log('Auth event with user:', event);
         await loadProfile(session.user.id, session.user.email);
       }
     });

    // If your service returns an unsubscribe function instead:
    // const unsubscribe = authService.onAuthStateChange((event, session) => { ... });
    // return () => unsubscribe();

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    const result = await authService.signInWithEmail(email);
    setState(prev => ({ ...prev, isLoading: false }));
    return result;
  };

  const signOut = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    const result = await authService.signOut();
    setState(prev => ({ ...prev, isLoading: false }));
    return result;
  };

  const createProfile = async (username: string) => {
    if (!state.user) return { success: false, error: 'No user found' };
    setState(prev => ({ ...prev, isLoading: true }));
    const { profile, error } = await authService.createProfile(state.user.id, username);
    if (profile) {
      setState({ user: profile, isLoading: false, isAuthenticated: true });
      return { success: true, error: null };
    }
    setState(prev => ({ ...prev, isLoading: false }));
    return { success: false, error };
  };

  return { ...state, signIn, signOut, createProfile };
};
