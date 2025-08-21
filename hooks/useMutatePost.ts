import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsService } from '@/services/posts';
import { Post } from '@/types';
import { CreatePostInput } from '@/lib/validators';

export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePostInput) => {
      const result = await postsService.createPost(data.content);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.post!;
    },
    onMutate: async (newPost) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['posts'] });

      // Snapshot the previous value
      const previousPosts = queryClient.getQueryData(['posts']);

      // Optimistically update to the new value
      queryClient.setQueryData(['posts'], (old: any) => {
        if (!old?.pages) return old;
        
        const optimisticPost: Post = {
          id: `temp-${Date.now()}`,
          author_id: 'temp-author',
          content: newPost.content,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          author: { id: 'temp-author', username: 'You', created_at: new Date().toISOString() },
          likes_count: 0,
          is_liked: false,
        };

        return {
          ...old,
          pages: old.pages.map((page: any, index: number) => {
            if (index === 0) {
              return {
                ...page,
                data: [optimisticPost, ...page.data],
              };
            }
            return page;
          }),
        };
      });

      return { previousPosts };
    },
    onError: (err, newPost, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPosts) {
        queryClient.setQueryData(['posts'], context.previousPosts);
      }
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const result = await postsService.deletePost(postId);
      if (result.error) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
};

