export interface Post {
  id: string;
  content: string;
  author_id: string;
  author: {
    id: string;
    username: string; // Required in your schema
  };
  created_at: string;
  // updated_at not in your schema
}

export interface PostsResponse {
  posts: Post[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface PostsQueryParams {
  cursor?: string;
  limit?: number;
}

export interface CreatePostData {
  content: string; // Max 280 characters as per your schema
}

// Add like-related types since you have a likes table
export interface Like {
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface PostWithLikes extends Post {
  likes?: Array<{ count: number }>;
  is_liked?: boolean;
}
