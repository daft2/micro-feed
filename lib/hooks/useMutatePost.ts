import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../contexts/ToastContext";
import { postsService } from "../services/posts";
import { CreatePostData } from "../types/post";
import { getErrorMessage } from "../utils/errorHandling";

export function useMutatePost() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const createPostMutation = useMutation({
    mutationFn: (postData: CreatePostData) => postsService.createPost(postData),
    onSuccess: () => {
      // Show success toast
      showToast("Post created successfully!", "success");
      // Invalidate queries to show the new post
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (err) => {
      // Show error toast
      const errorMessage = getErrorMessage(err);
      showToast(errorMessage, "error");
    },
  });

  return {
    createPost: createPostMutation.mutate,
    createPostAsync: createPostMutation.mutateAsync,
    isCreatingPost: createPostMutation.isPending,
    error: createPostMutation.error,
  };
}
