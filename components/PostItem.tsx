import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-remix-icon";
import { useAuth } from "../lib/auth-context";
import { useLike } from "../lib/hooks/useLike";
import { Post } from "../lib/types/post";

interface PostItemProps {
  post: Post;
  onDelete?: (postId: string) => void;
  isOwnPost?: boolean;
}

function PostItemComponent({
  post,
  onDelete,
  isOwnPost = false,
}: PostItemProps) {
  const { user } = useAuth();
  const { like, unlike, isLiking, isUnliking } = useLike();

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Memoized values to prevent unnecessary recalculations
  const authorDisplayName = useMemo(
    () => post.author.username,
    [post.author.username]
  );
  const likesCount = useMemo(
    () => (post as any).likes?.[0]?.count || 0,
    [post.likes]
  );
  const isLiked = useMemo(
    () => (post as any).is_liked || false,
    [post.is_liked]
  );

  // Memoized callback functions to prevent unnecessary re-renders
  const handleLikeToggle = useCallback(() => {
    if (!user) return;

    if (isLiked) {
      unlike({ postId: post.id, userId: user.id });
    } else {
      like({ postId: post.id, userId: user.id });
    }
  }, [user, isLiked, unlike, like, post.id, user?.id]);

  const handleDelete = useCallback(() => {
    onDelete?.(post.id);
  }, [onDelete, post.id]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{authorDisplayName}</Text>
          <Text style={styles.timestamp}>
            {formatTimestamp(post.created_at)}
          </Text>
        </View>
        {isOwnPost && onDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            accessibilityLabel={`Delete post by ${authorDisplayName}`}
            accessibilityHint="Double tap to delete this post"
            accessibilityRole="button"
          >
            <Text style={styles.deleteButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.content}>{post.content}</Text>

      {/* Like Button */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.likeButton}
          onPress={handleLikeToggle}
          disabled={isLiking || isUnliking}
          accessibilityLabel={`${
            isLiked ? "Unlike" : "Like"
          } post by ${authorDisplayName}`}
          accessibilityHint={`Double tap to ${
            isLiked ? "unlike" : "like"
          } this post`}
          accessibilityRole="button"
          accessibilityState={{ disabled: isLiking || isUnliking }}
        >
          <View style={styles.likeIcon}>
            <Icon
              name={isLiked ? "heart-fill" : "heart-line"}
              size={16}
              color={isLiked ? "#EF4444" : "#94A3B8"}
            />
          </View>
          <Text style={[styles.likesCount, isLiked && styles.likesCountActive]}>
            {likesCount}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: "#334155",
    marginBottom: 4,
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  deleteButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  likeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minHeight: 44,
    minWidth: 44,
  },
  likeIcon: {
    marginRight: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  likesCount: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },
  likesCountActive: {
    color: "#EF4444",
    fontWeight: "700",
  },
});

// Memoize the component to prevent unnecessary re-renders
export const PostItem = React.memo(PostItemComponent);
