import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { useAuth } from "../auth-context";
import { useToast } from "../contexts/ToastContext";
import { postsService } from "../services/posts";
import { CreatePostData } from "../types/post";
import { getErrorMessage } from "../utils/errorHandling";

export function usePosts(filter?: "all" | "mine", search?: string) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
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
    queryKey: ["posts", filter, search],
    queryFn: ({ pageParam }) =>
      postsService.fetchPosts({ cursor: pageParam, filter, search }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const createPostMutation = useMutation({
    mutationFn: (postData: CreatePostData) => postsService.createPost(postData),
    onSuccess: () => {
      showToast("Post created successfully!", "success");
      // Invalidate queries to show the new post
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (err) => {
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId: string) => postsService.deletePost(postId),
    onSuccess: () => {
      showToast("Post deleted successfully!", "success");
      // Invalidate queries to remove the deleted post
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (err) => {
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");
    },
  });

  // Flatten all posts from all pages (memoized)
  const posts = useMemo(
    () => data?.pages.flatMap((page) => page.posts) ?? [],
    [data?.pages]
  );

  // Check user likes for all posts
  useEffect(() => {
    if (posts.length > 0) {
      const postIds = posts.map((post) => post.id);
      postsService.checkUserLikes(postIds).then((likesMap) => {
        // Update posts with like status using the correct query key
        queryClient.setQueryData(["posts", filter, search], (old: any) => {
          if (!old?.pages) return old;

          return {
            ...old,
            pages: old.pages.map((page: any) => ({
              ...page,
              posts: page.posts.map((post: any) => ({
                ...post,
                is_liked: likesMap[post.id] || false,
              })),
            })),
          };
        });
      });
    }
  }, [posts, queryClient, filter, search]);

  // Note: Realtime integration temporarily disabled to fix app startup issues
  // Will be re-enabled once basic functionality is working

  // Memoized callbacks to prevent unnecessary re-renders
  const createPost = useCallback(
    (postData: CreatePostData) => {
      createPostMutation.mutate(postData);
    },
    [createPostMutation]
  );

  const deletePost = useCallback(
    (postId: string) => {
      deletePostMutation.mutate(postId);
    },
    [deletePostMutation]
  );

  return {
    posts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
    createPost,
    createPostAsync: createPostMutation.mutateAsync,
    isCreatingPost: createPostMutation.isPending,
    deletePost,
    isDeletingPost: deletePostMutation.isPending,
  };
}
