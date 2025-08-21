import { supabase, handleSupabaseError } from "@/lib/supabase";
import { Post, PaginatedResponse, PostFilters } from "@/types";

export const postsService = {
  async getPosts(
    filters: PostFilters,
    cursor?: string,
    limit: number = 5
  ): Promise<{ data: PaginatedResponse<Post> | null; error: string | null }> {
    try {
      let query = supabase
        .from("posts")
        .select(
          `
            *,
            author:profiles!posts_author_id_fkey(id, username, created_at),
            likes:likes(user_id)
          `
        )
        .order("created_at", { ascending: false })
        .limit(limit + 1); // Get one extra to check if there are more

      // Apply filters
      if (filters.filter === "mine") {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          query = query.eq("author_id", user.id);
        }
      }

      if (filters.search) {
        query = query.ilike("content", `%${filters.search}%`);
      }

      // Apply cursor pagination
      if (cursor) {
        query = query.lt("created_at", cursor);
      }

      const { data, error } = await query;

      if (error) throw error;

      const hasMore = data.length > limit;
      const posts = hasMore ? data.slice(0, limit) : data;
      const nextCursor = hasMore
        ? posts[posts.length - 1]?.created_at
        : undefined;

      const transformedPosts: Post[] = posts.map((post: any) => ({
        id: post.id,
        author_id: post.author_id,
        content: post.content,
        created_at: post.created_at,
        updated_at: post.updated_at,
        author: post.author,
        likes_count: post.likes?.length ?? 0,
        is_liked: false,
      }));
      return {
        data: {
          data: transformedPosts,
          hasMore,
          nextCursor,
        },
        error: null,
      };
    } catch (error) {
      return { data: null, error: handleSupabaseError(error) };
    }
  },

  async createPost(
    content: string
  ): Promise<{ post: Post | null; error: string | null }> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("posts")
        .insert({ content, author_id: user.id })
        .select(
          `
    *,
    author:profiles!posts_author_id_fkey(id, username, created_at)
  `
        )
        .single();

      if (error) throw error;

      const post: Post = {
        id: data.id,
        author_id: data.author_id,
        content: data.content,
        created_at: data.created_at,
        updated_at: data.updated_at,
        author: data.author,
        likes_count: 0,
        is_liked: false,
      };

      return { post, error: null };
    } catch (error) {
      return { post: null, error: handleSupabaseError(error) };
    }
  },

  async deletePost(
    postId: string
  ): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase.from("posts").delete().eq("id", postId);

      if (error) throw error;
      return { success: true, error: null };
    } catch (error) {
      return { success: false, error: handleSupabaseError(error) };
    }
  },

  async getLikedPosts(
    userId: string
  ): Promise<{ likedPostIds: string[]; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from("likes")
        .select("post_id")
        .eq("user_id", userId);

      if (error) throw error;

      const likedPostIds = data?.map((like) => like.post_id) || [];
      return { likedPostIds, error: null };
    } catch (error) {
      return { likedPostIds: [], error: handleSupabaseError(error) };
    }
  },
};
