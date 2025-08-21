export interface User {
  id: string;
  username: string;
  created_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author?: User;
  likes_count?: number;
  is_liked?: boolean;
}

export interface Like {
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  nextCursor?: string;
}

export interface CreatePostData {
  content: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export type FeedFilter = 'all' | 'mine';

export interface PostFilters {
  filter: FeedFilter;
  search?: string;
}

