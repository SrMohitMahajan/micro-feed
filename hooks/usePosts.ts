import { useInfiniteQuery, useQueryClient, useQuery } from '@tanstack/react-query';
import { postsService } from '@/services/posts';
import { PostFilters } from '@/types';
import { useAuth } from '@/hooks/useAuth';

export const usePosts = (filters: PostFilters) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['posts', filters],
    queryFn: async ({ pageParam }) => {
      const result = await postsService.getPosts(filters, pageParam);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data!;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined as string | undefined,
  });

  // Fetch liked posts for the current user
  const { data: likedPostsData } = useQuery({
    queryKey: ['likedPosts', user?.id],
    queryFn: async () => {
      if (!user) return { likedPostIds: [] };
      return postsService.getLikedPosts(user.id);
    },
    enabled: !!user,
  });

  const likedPostIds = likedPostsData?.likedPostIds || [];
  const posts = data?.pages.flatMap(page => page.data).map(post => ({
    ...post,
    is_liked: likedPostIds.includes(post.id),
  })) ?? [];

  const invalidatePosts = () => {
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    queryClient.invalidateQueries({ queryKey: ['likedPosts'] });
  };

  return {
    posts,
    isLoading,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
    invalidatePosts,
  };
};
