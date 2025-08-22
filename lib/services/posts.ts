import { supabase } from "../supabase";
import {
  CreatePostData,
  Post,
  PostsQueryParams,
  PostsResponse,
} from "../types/post";

// Extend the query params to include filter and search
interface ExtendedPostsQueryParams extends PostsQueryParams {
  filter?: "all" | "mine";
  search?: string;
}

const POSTS_PER_PAGE = 10;

export const postsService = {
  async fetchPosts({
    cursor,
    limit = POSTS_PER_PAGE,
    filter = "all",
    search,
  }: ExtendedPostsQueryParams = {}): Promise<PostsResponse> {
    try {
      let query = supabase
        .from("posts")
        .select(
          `
          id,
          content,
          author_id,
          created_at,
          author:profiles!posts_author_id_fkey (
            id,
            username
          ),
          likes:likes(count)
        `
        )
        .order("created_at", { ascending: false })
        .limit(limit + 1); // Fetch one extra to check if there are more

      // Apply filter
      if (filter === "mine") {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          query = query.eq("author_id", user.id);
        }
      }

      // Apply search filter
      if (search && search.trim()) {
        query = query.ilike("content", `%${search.trim()}%`);
      }

      if (cursor) {
        query = query.lt("created_at", cursor);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching posts:", error);
        throw new Error(error.message);
      }

      const posts = data || [];
      const hasMore = posts.length > limit;
      const postsToReturn = hasMore ? posts.slice(0, limit) : posts;
      const nextCursor = hasMore ? posts[limit - 1]?.created_at : undefined;

      return {
        posts: postsToReturn,
        nextCursor,
        hasMore,
      };
    } catch (error) {
      console.error("Posts service error:", error);
      throw error;
    }
  },

  async createPost(postData: CreatePostData): Promise<Post> {
    try {
      // Validate content length (280 chars as per your schema)
      if (postData.content.length > 280) {
        throw new Error("Post content must be 280 characters or less");
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("User not authenticated");
      }

      const { data, error } = await supabase
        .from("posts")
        .insert({
          content: postData.content,
          author_id: user.id,
        })
        .select(
          `
          id,
          content,
          author_id,
          created_at,
          author:profiles!posts_author_id_fkey (
            id,
            username
          ),
          likes:likes(count)
        `
        )
        .single();

      if (error) {
        console.error("Error creating post:", error);
        throw new Error(error.message);
      }

      return data;
    } catch (error) {
      console.error("Create post service error:", error);
      throw error;
    }
  },

  async deletePost(postId: string): Promise<void> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("User not authenticated");
      }

      const { error } = await supabase
        .from("posts")
        .delete()
        .eq("id", postId)
        .eq("author_id", user.id); // Only allow deletion by author

      if (error) {
        console.error("Error deleting post:", error);
        throw new Error(error.message);
      }
    } catch (error) {
      console.error("Delete post service error:", error);
      throw error;
    }
  },

  async checkUserLikes(postIds: string[]): Promise<Record<string, boolean>> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return {};
      }

      const { data, error } = await supabase
        .from("likes")
        .select("post_id")
        .in("post_id", postIds)
        .eq("user_id", user.id);

      if (error) {
        console.error("Error checking user likes:", error);
        return {};
      }

      const likedPosts = data || [];
      const likesMap: Record<string, boolean> = {};

      postIds.forEach((postId) => {
        likesMap[postId] = likedPosts.some((like) => like.post_id === postId);
      });

      return likesMap;
    } catch (error) {
      console.error("Check user likes error:", error);
      return {};
    }
  },
};
