import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../contexts/ToastContext";
import { supabase } from "../supabase";
import { getErrorMessage } from "../utils/errorHandling";

export function useLike() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const likeMutation = useMutation({
    onMutate: async ({ postId, userId }) => {
      // Cancel any outgoing refetches for all post queries
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      // Snapshot the previous values for all post queries
      const previousPosts = queryClient.getQueryData(["posts"]);
      const previousPostsAll = queryClient.getQueryData(["posts", "all"]);
      const previousPostsMine = queryClient.getQueryData(["posts", "mine"]);

      // Optimistically update all post queries
      const updatePostLikes = (old: any) => {
        if (!old?.pages) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: any) => {
              if (post.id === postId) {
                return {
                  ...post,
                  is_liked: true,
                  likes: [{ count: (post.likes?.[0]?.count || 0) + 1 }],
                };
              }
              return post;
            }),
          })),
        };
      };

      // Update all post queries
      queryClient.setQueryData(["posts"], updatePostLikes);
      queryClient.setQueryData(["posts", "all"], updatePostLikes);
      queryClient.setQueryData(["posts", "mine"], updatePostLikes);

      // Update search queries by finding all existing post queries and updating them
      const allQueries = queryClient.getQueriesData({ queryKey: ["posts"] });
      console.log(
        "🔍 Found queries to update:",
        allQueries.map(([key]) => key)
      );
      allQueries.forEach(([queryKey, data]) => {
        if (Array.isArray(queryKey) && queryKey.length >= 2) {
          queryClient.setQueryData(queryKey, updatePostLikes);
        }
      });

      console.log("✅ Cache updated for like:", postId);
      // Return a context object with the snapshotted values
      return { previousPosts, previousPostsAll, previousPostsMine };
    },
    mutationFn: async ({
      postId,
      userId,
    }: {
      postId: string;
      userId: string;
    }) => {
      console.log("🔵 Like mutation started:", { postId, userId });

      // First check if user profile exists
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .single();

      if (profileError || !profile) {
        console.error("❌ User profile not found:", { userId, profileError });

        // Try to create the profile for the current user
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user && user.id === userId) {
          console.log("🔧 Attempting to create missing profile...");
          const { error: insertError } = await supabase
            .from("profiles")
            .insert({
              id: user.id,
              username: user.email?.split("@")[0] || "user",
            });

          if (insertError) {
            console.error("❌ Failed to create profile:", insertError);
            throw new Error("User profile not found and could not be created");
          }
          console.log("✅ Profile created successfully");
        } else {
          throw new Error("User profile not found");
        }
      }

      const { error } = await supabase
        .from("likes")
        .insert({ post_id: postId, user_id: userId });

      if (error) {
        console.error("🔴 Like mutation error:", error);
        throw new Error(error.message);
      }

      console.log("✅ Like mutation successful");
    },
    onSuccess: () => {
      console.log("🎉 Like mutation succeeded");
      showToast("Post liked successfully!", "success");
      // No need to invalidate queries - optimistic updates handle the UI
    },
    onError: (err, variables, context) => {
      console.error("❌ Like mutation error:", err);
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");

      // If the mutation fails, roll back all post queries
      if (context?.previousPosts) {
        queryClient.setQueryData(["posts"], context.previousPosts);
      }
      if (context?.previousPostsAll) {
        queryClient.setQueryData(["posts", "all"], context.previousPostsAll);
      }
      if (context?.previousPostsMine) {
        queryClient.setQueryData(["posts", "mine"], context.previousPostsMine);
      }
    },
  });

  const unlikeMutation = useMutation({
    onMutate: async ({ postId, userId }) => {
      // Cancel any outgoing refetches for all post queries
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      // Snapshot the previous values for all post queries
      const previousPosts = queryClient.getQueryData(["posts"]);
      const previousPostsAll = queryClient.getQueryData(["posts", "all"]);
      const previousPostsMine = queryClient.getQueryData(["posts", "mine"]);

      // Optimistically update all post queries
      const updatePostLikes = (old: any) => {
        if (!old?.pages) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            posts: page.posts.map((post: any) => {
              if (post.id === postId) {
                return {
                  ...post,
                  is_liked: false,
                  likes: [
                    { count: Math.max(0, (post.likes?.[0]?.count || 0) - 1) },
                  ],
                };
              }
              return post;
            }),
          })),
        };
      };

      // Update all post queries
      queryClient.setQueryData(["posts"], updatePostLikes);
      queryClient.setQueryData(["posts", "all"], updatePostLikes);
      queryClient.setQueryData(["posts", "mine"], updatePostLikes);

      // Update search queries by finding all existing post queries and updating them
      const allQueries = queryClient.getQueriesData({ queryKey: ["posts"] });
      allQueries.forEach(([queryKey, data]) => {
        if (Array.isArray(queryKey) && queryKey.length >= 2) {
          queryClient.setQueryData(queryKey, updatePostLikes);
        }
      });

      // Return a context object with the snapshotted values
      return { previousPosts, previousPostsAll, previousPostsMine };
    },
    mutationFn: async ({
      postId,
      userId,
    }: {
      postId: string;
      userId: string;
    }) => {
      console.log("🔴 Unlike mutation started:", { postId, userId });

      // Check if user profile exists (similar to like mutation)
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .single();

      if (profileError || !profile) {
        console.error("❌ User profile not found for unlike:", {
          userId,
          profileError,
        });
        throw new Error("User profile not found");
      }

      const { error } = await supabase
        .from("likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", userId);

      if (error) {
        console.error("❌ Unlike mutation error:", error);
        throw new Error(error.message);
      }

      console.log("✅ Unlike mutation successful");
    },
    onSuccess: () => {
      console.log("🎉 Unlike mutation succeeded");
      showToast("Post unliked successfully!", "success");
    },
    onError: (err, variables, context) => {
      console.error("❌ Unlike mutation error:", err);
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");

      // If the mutation fails, roll back all post queries
      if (context?.previousPosts) {
        queryClient.setQueryData(["posts"], context.previousPosts);
      }
      if (context?.previousPostsAll) {
        queryClient.setQueryData(["posts", "all"], context.previousPostsAll);
      }
      if (context?.previousPostsMine) {
        queryClient.setQueryData(["posts", "mine"], context.previousPostsMine);
      }
    },
  });

  return {
    like: likeMutation.mutate,
    unlike: unlikeMutation.mutate,
    isLiking: likeMutation.isPending,
    isUnliking: unlikeMutation.isPending,
    likeError: likeMutation.error,
    unlikeError: unlikeMutation.error,
  };
}
