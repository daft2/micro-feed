import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "../contexts/ToastContext";
import { postsService } from "../services/posts";
import { CreatePostData } from "../types/post";
import { getErrorMessage } from "../utils/errorHandling";

export function usePosts(filter?: "all" | "mine", search?: string) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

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
      // Invalidate and refetch posts to show the new post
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
      // Invalidate and refetch posts to remove the deleted post
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (err) => {
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");
    },
  });

  // Flatten all posts from all pages
  const posts = data?.pages.flatMap((page) => page.posts) ?? [];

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
  }, [posts, queryClient, filter]);

  return {
    posts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
    createPost: createPostMutation.mutate,
    createPostAsync: createPostMutation.mutateAsync,
    isCreatingPost: createPostMutation.isPending,
    deletePost: deletePostMutation.mutate,
    isDeletingPost: deletePostMutation.isPending,
  };
}
