import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-remix-icon";
import { useAuth } from "../lib/auth-context";
import { useLike } from "../lib/hooks/useLike";
import { useThemeColors } from "../lib/hooks/useThemeColors";
import { PostWithLikes } from "../lib/types/post";

interface PostItemProps {
  post: PostWithLikes;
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
  const colors = useThemeColors();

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
  const likesCount = useMemo(() => post.likes?.[0]?.count || 0, [post.likes]);
  const isLiked = useMemo(() => post.is_liked || false, [post.is_liked]);

  // Debug logging
  console.log("🎯 PostItem render:", {
    postId: post.id,
    likesCount,
    isLiked,
    likes: post.likes,
    is_liked: post.is_liked,
  });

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
    <View
      style={[styles.container, { backgroundColor: colors.backgroundCard }]}
    >
      <View style={styles.header}>
        <View style={styles.authorInfo}>
          <Text style={[styles.authorName, { color: colors.text }]}>
            {authorDisplayName}
          </Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
            {formatTimestamp(post.created_at)}
          </Text>
        </View>
        {isOwnPost && onDelete && (
          <TouchableOpacity
            style={[styles.deleteButton, { backgroundColor: colors.error }]}
            onPress={handleDelete}
            accessibilityLabel={`Delete post by ${authorDisplayName}`}
            accessibilityHint="Double tap to delete this post"
            accessibilityRole="button"
          >
            <Text
              style={[styles.deleteButtonText, { color: colors.textInverse }]}
            >
              ×
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.content, { color: colors.text }]}>
        {post.content}
      </Text>

      {/* Like Button */}
      <View
        style={[styles.actionsContainer, { borderTopColor: colors.border }]}
      >
        <TouchableOpacity
          style={[
            styles.likeButton,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.border,
            },
          ]}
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
              color={isLiked ? colors.error : colors.textTertiary}
            />
          </View>
          <Text
            style={[
              styles.likesCount,
              { color: isLiked ? colors.error : colors.textSecondary },
              isLiked && styles.likesCountActive,
            ]}
          >
            {likesCount}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 13,
    fontWeight: "500",
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 4,
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  deleteButtonText: {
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
  },
  likeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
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
