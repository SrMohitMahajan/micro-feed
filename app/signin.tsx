import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTheme } from '@/theme';
import { useAuth } from '@/hooks/useAuth';

const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type SignInInput = z.infer<typeof signInSchema>;

export default function SignInScreen() {
  const theme = useTheme();
  const { signIn, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Reset email sent state when user becomes authenticated
  useEffect(() => {
    console.log('SignInScreen: isAuthenticated changed to:', isAuthenticated);
    if (isAuthenticated) {
      console.log('SignInScreen: User authenticated, resetting email sent state');
      setEmailSent(false);
      // Force a re-render to show the main app
      // The parent component (index.tsx) should handle the redirect
    }
  }, [isAuthenticated]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: SignInInput) => {
    setIsLoading(true);
    try {
      console.log('Sending magic link to:', data.email);
      const result = await signIn(data.email);
      console.log('Sign in result:', result);
      
      if (result.success) {
        setEmailSent(true);
        Alert.alert(
          'Check your email',
          'We\'ve sent you a magic link. Click the link in your email to sign in.'
        );
      } else {
        console.error('Sign in failed:', result.error);
        Alert.alert('Error', result.error || 'Failed to send magic link');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = () => {
    setEmailSent(false);
  };

  const renderEmailForm = () => (
    <View style={styles.form}>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.surface,
                color: theme.colors.text,
                borderColor: errors.email ? theme.colors.error : theme.colors.border,
              },
            ]}
            placeholder="Enter your email address"
            placeholderTextColor={theme.colors.textSecondary}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            accessibilityLabel="Email input"
          />
        )}
      />
      
      {errors.email && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {errors.email.message}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.authButton,
          { backgroundColor: theme.colors.primary },
          isLoading && { opacity: 0.7 },
        ]}
        onPress={handleSubmit(onSubmit)}
        disabled={isLoading}
        accessibilityLabel="Send magic link"
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.authButtonText}>Send Magic Link</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderEmailSent = () => (
    <View style={styles.form}>
      <View style={[styles.successCard, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.successTitle, { color: theme.colors.text }]}>
          📧 Check your email
        </Text>
        <Text style={[styles.successMessage, { color: theme.colors.textSecondary }]}>
          We've sent a magic link to your email address. Click the link to sign in to Micro Feed.
        </Text>
        <Text style={[styles.successNote, { color: theme.colors.textSecondary }]}>
          The link will expire in 1 hour for security.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.authButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
        onPress={handleResend}
        accessibilityLabel="Resend magic link"
      >
        <Text style={[styles.authButtonText, { color: theme.colors.text }]}>
          Resend Magic Link
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Welcome to Micro Feed
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {emailSent 
              ? 'Check your email for the magic link' 
              : 'Sign in with magic link'
            }
          </Text>

          {emailSent ? renderEmailSent() : renderEmailForm()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
  },
  form: {
    gap: 16,
  },
  input: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 56,
  },
  errorText: {
    fontSize: 14,
    marginLeft: 4,
  },
  authButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  authButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  successCard: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  successMessage: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  successNote: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
