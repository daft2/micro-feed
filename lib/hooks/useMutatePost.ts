import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../contexts/ToastContext";
import { postsService } from "../services/posts";
import { CreatePostData, Post } from "../types/post";
import { getErrorMessage } from "../utils/errorHandling";

export function useMutatePost() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const createPostMutation = useMutation({
    mutationFn: (postData: CreatePostData) => postsService.createPost(postData),
    onMutate: async (newPost) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      // Snapshot the previous value
      const previousPosts = queryClient.getQueryData(["posts"]);

      // Optimistically update to the new value
      queryClient.setQueryData(["posts"], (old: any) => {
        if (!old?.pages) return old;

        const optimisticPost: Post = {
          id: `temp-${Date.now()}`, // Temporary ID
          content: newPost.content,
          author_id: "current-user", // Will be replaced with actual user ID
          author: {
            id: "current-user",
            username: "You", // Will be replaced with actual username
          },
          created_at: new Date().toISOString(),
        };

        return {
          ...old,
          pages: [
            {
              ...old.pages[0],
              posts: [optimisticPost, ...old.pages[0].posts],
            },
            ...old.pages.slice(1),
          ],
        };
      });

      // Return a context object with the snapshotted value
      return { previousPosts };
    },
    onError: (err, newPost, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPosts) {
        queryClient.setQueryData(["posts"], context.previousPosts);
      }

      // Show error toast
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onSuccess: () => {
      // Show success toast
      showToast("Post created successfully!", "success");
    },
  });

  return {
    createPost: createPostMutation.mutate,
    createPostAsync: createPostMutation.mutateAsync,
    isCreatingPost: createPostMutation.isPending,
    error: createPostMutation.error,
  };
}
