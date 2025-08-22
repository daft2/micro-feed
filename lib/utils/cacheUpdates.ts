import { QueryClient } from "@tanstack/react-query";
import { RealtimeLikeChange, RealtimePostChange } from "../services/realtime";
import { PostWithLikes } from "../types/post";

/**
 * Update posts cache when a new post is created
 */
export function addPostToCache(
  queryClient: QueryClient,
  newPost: PostWithLikes,
  filter?: "all" | "mine",
  search?: string
) {
  // Update all relevant query keys
  const queryKeys = [["posts"], ["posts", "all"], ["posts", "mine"]];

  // Add search queries if search is provided
  if (search) {
    queryKeys.push(["posts", "all", search]);
    queryKeys.push(["posts", "mine", search]);
  }

  queryKeys.forEach((queryKey) => {
    queryClient.setQueryData(queryKey, (old: any) => {
      if (!old?.pages) return old;

      // Add the new post to the first page
      const updatedPages = [...old.pages];
      if (updatedPages[0]?.posts) {
        updatedPages[0] = {
          ...updatedPages[0],
          posts: [newPost, ...updatedPages[0].posts],
        };
      }

      return {
        ...old,
        pages: updatedPages,
      };
    });
  });
}

/**
 * Update posts cache when a post is updated
 */
export function updatePostInCache(
  queryClient: QueryClient,
  updatedPost: PostWithLikes,
  filter?: "all" | "mine",
  search?: string
) {
  const queryKeys = [["posts"], ["posts", "all"], ["posts", "mine"]];

  if (search) {
    queryKeys.push(["posts", "all", search]);
    queryKeys.push(["posts", "mine", search]);
  }

  queryKeys.forEach((queryKey) => {
    queryClient.setQueryData(queryKey, (old: any) => {
      if (!old?.pages) return old;

      const updatedPages = old.pages.map((page: any) => ({
        ...page,
        posts: page.posts.map((post: PostWithLikes) =>
          post.id === updatedPost.id ? updatedPost : post
        ),
      }));

      return {
        ...old,
        pages: updatedPages,
      };
    });
  });
}

/**
 * Remove post from cache when deleted
 */
export function removePostFromCache(
  queryClient: QueryClient,
  postId: string,
  filter?: "all" | "mine",
  search?: string
) {
  const queryKeys = [["posts"], ["posts", "all"], ["posts", "mine"]];

  if (search) {
    queryKeys.push(["posts", "all", search]);
    queryKeys.push(["posts", "mine", search]);
  }

  queryKeys.forEach((queryKey) => {
    queryClient.setQueryData(queryKey, (old: any) => {
      if (!old?.pages) return old;

      const updatedPages = old.pages.map((page: any) => ({
        ...page,
        posts: page.posts.filter((post: PostWithLikes) => post.id !== postId),
      }));

      return {
        ...old,
        pages: updatedPages,
      };
    });
  });
}

/**
 * Update like count and status in cache when likes change
 */
export function updateLikesInCache(
  queryClient: QueryClient,
  likeChange: RealtimeLikeChange,
  userId: string
) {
  const { eventType, newRecord, oldRecord } = likeChange;
  const postId = newRecord?.post_id || oldRecord?.post_id;

  if (!postId) return;

  const queryKeys = [["posts"], ["posts", "all"], ["posts", "mine"]];

  // Find all search queries
  const allQueries = queryClient.getQueriesData({ queryKey: ["posts"] });
  allQueries.forEach(([queryKey]) => {
    if (Array.isArray(queryKey) && queryKey.length >= 2) {
      queryKeys.push(queryKey);
    }
  });

  queryKeys.forEach((queryKey) => {
    queryClient.setQueryData(queryKey, (old: any) => {
      if (!old?.pages) return old;

      const updatedPages = old.pages.map((page: any) => ({
        ...page,
        posts: page.posts.map((post: PostWithLikes) => {
          if (post.id !== postId) return post;

          // Update like count and status
          const currentLikesCount = post.likes?.[0]?.count || 0;
          let newLikesCount = currentLikesCount;
          let isLiked = post.is_liked || false;

          if (eventType === "INSERT" && newRecord) {
            // New like added
            newLikesCount = currentLikesCount + 1;
            if (newRecord.user_id === userId) {
              isLiked = true;
            }
          } else if (eventType === "DELETE" && oldRecord) {
            // Like removed
            newLikesCount = Math.max(0, currentLikesCount - 1);
            if (oldRecord.user_id === userId) {
              isLiked = false;
            }
          }

          return {
            ...post,
            likes: [{ count: newLikesCount }],
            is_liked: isLiked,
          };
        }),
      }));

      return {
        ...old,
        pages: updatedPages,
      };
    });
  });
}

/**
 * Handle realtime post changes and update cache accordingly
 */
export function handleRealtimePostChange(
  queryClient: QueryClient,
  change: RealtimePostChange,
  filter?: "all" | "mine",
  search?: string
) {
  const { eventType, newRecord, oldRecord } = change;

  switch (eventType) {
    case "INSERT":
      if (newRecord) {
        addPostToCache(queryClient, newRecord, filter, search);
      }
      break;
    case "UPDATE":
      if (newRecord) {
        updatePostInCache(queryClient, newRecord, filter, search);
      }
      break;
    case "DELETE":
      if (oldRecord) {
        removePostFromCache(queryClient, oldRecord.id, filter, search);
      }
      break;
  }
}

/**
 * Handle realtime like changes and update cache accordingly
 */
export function handleRealtimeLikeChange(
  queryClient: QueryClient,
  change: RealtimeLikeChange,
  userId: string
) {
  updateLikesInCache(queryClient, change, userId);
}

/**
 * Invalidate and refetch specific queries
 */
export function invalidateQueries(
  queryClient: QueryClient,
  filter?: "all" | "mine",
  search?: string
) {
  const queryKeys = [["posts"], ["posts", "all"], ["posts", "mine"]];

  if (search) {
    queryKeys.push(["posts", "all", search]);
    queryKeys.push(["posts", "mine", search]);
  }

  queryKeys.forEach((queryKey) => {
    queryClient.invalidateQueries({ queryKey });
  });
}
