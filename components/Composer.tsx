import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createPostSchema, CreatePostInput } from '@/lib/validators';
import { useTheme } from '@/theme';
import { useCreatePost } from '@/hooks/useMutatePost';

interface ComposerProps {
  onSuccess?: () => void;
}

export const Composer = ({ onSuccess }: ComposerProps) => {
  const theme = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const createPostMutation = useCreatePost();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      content: '',
    },
  });

  const content = watch('content');
  const characterCount = content.length;
  const maxCharacters = 280;

  const onSubmit = async (data: CreatePostInput) => {
    try {
      await createPostMutation.mutateAsync(data);
      reset();
      setIsExpanded(false);
      onSuccess?.();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to create post');
    }
  };

  const handleFocus = () => {
    setIsExpanded(true);
  };

  const handleCancel = () => {
    setIsExpanded(false);
    reset();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      <Controller
        control={control}
        name="content"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.input,
              {
                color: theme.colors.text,
                borderColor: errors.content ? theme.colors.error : theme.colors.border,
                backgroundColor: theme.colors.surface,
              },
            ]}
            placeholder="What's happening?"
            placeholderTextColor={theme.colors.textSecondary}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            onFocus={handleFocus}
            multiline
            maxLength={maxCharacters}
            textAlignVertical="top"
          />
        )}
      />
      
      {errors.content && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {errors.content.message}
        </Text>
      )}
      
      <View style={styles.footer}>
        <Text
          style={[
            styles.characterCount,
            {
              color:
                characterCount > maxCharacters * 0.8
                  ? theme.colors.warning
                  : theme.colors.textSecondary,
            },
          ]}
        >
          {characterCount}/{maxCharacters}
        </Text>
        
        {isExpanded && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              accessibilityLabel="Cancel post"
            >
              <Text style={[styles.cancelText, { color: theme.colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.postButton,
                {
                  backgroundColor:
                    characterCount > 0 && characterCount <= maxCharacters
                      ? theme.colors.primary
                      : theme.colors.border,
                },
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={
                createPostMutation.isPending ||
                characterCount === 0 ||
                characterCount > maxCharacters
              }
              accessibilityLabel="Post"
            >
              <Text
                style={[
                  styles.postText,
                  {
                    color:
                      characterCount > 0 && characterCount <= maxCharacters
                        ? '#FFFFFF'
                        : theme.colors.textSecondary,
                  },
                ]}
              >
                {createPostMutation.isPending ? 'Posting...' : 'Post'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  input: {
    fontSize: 16,
    lineHeight: 24,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 100,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  characterCount: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
  postButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  postText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
