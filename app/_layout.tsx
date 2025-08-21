import { router, Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useEffect } from 'react';
import { Linking } from 'react-native';
import { supabase } from '@/lib/supabase';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    },
  },
});

export default function RootLayout() {
  useEffect(() => {
    const extractParams = (url: string) => {
      // Handles ?query and #hash styles
      const hasHash = url.includes('#');
      const raw = hasHash ? url.split('#')[1] : url.split('?')[1];
      const params = new URLSearchParams(raw ?? '');
      return {
        code: params.get('code'),
        access_token: params.get('access_token'),
        refresh_token: params.get('refresh_token'),
        error: params.get('error') || params.get('error_description'),
      };
    };
  
    const handleDeepLink = async (url: string) => {
      console.log('Deep link received:', url);
      const { code, access_token, refresh_token, error } = extractParams(url);
  
      if (error) {
        console.error('Auth error from provider:', error);
        return;
      }
  
      // New recommended mobile flow: PKCE
      if (code) {
        console.log('Auth code detected, exchanging...');
        try {
          // try string signature
          const { data, error } = await supabase.auth.exchangeCodeForSession(code as string);
          // if your SDK expects object:
          // const { data, error } = await supabase.auth.exchangeCodeForSession({ code });
  
          if (error) {
            console.error('exchangeCodeForSession error:', error);
            return;
          }
          console.log('Session established:', !!data?.session);
          router.replace('/');
          return;
        } catch (e) {
          console.error('exchangeCodeForSession threw:', e);
          return;
        }
      }
  
      // Legacy/implicit fallback (hash tokens)
      if (access_token && refresh_token) {
        console.log('Found tokens in hash, setting session...');
        const { error: setErr } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        if (setErr) {
          console.error('setSession error:', setErr);
          return;
        }
        router.replace('/');
      }
    };
  
    const handleInitialURL = async () => {
      const initialURL = await Linking.getInitialURL();
      if (initialURL) await handleDeepLink(initialURL);
    };
  
    const sub = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });
  
    handleInitialURL();
    return () => sub.remove();
  }, []);
  

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        />
        <Toast />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
