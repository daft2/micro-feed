import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-remix-icon";
import { SafeAreaView } from "react-native-safe-area-context";
import { PostItem } from "../../components/PostItem";
import { useAuth } from "../../lib/auth-context";
import { useToast } from "../../lib/contexts/ToastContext";
import { usePosts } from "../../lib/hooks/usePosts";
import { useThemeColors } from "../../lib/hooks/useThemeColors";
import { Post } from "../../lib/types/post";

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const colors = useThemeColors();
  const {
    posts,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    deletePost,
  } = usePosts(filter, searchQuery);

  const { showToast } = useToast();

  const goToProfile = () => {
    router.push("/profile");
  };

  const handleRefresh = async () => {
    try {
      await refetch();
      showToast("Posts refreshed!", "success");
    } catch (error) {
      showToast("Failed to refresh posts", "error");
    }
  };

  // Memoized callbacks for FlatList performance
  const keyExtractor = useCallback((item: Post) => item.id, []);
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: 180, // Approximate height of PostItem
      offset: 180 * index,
      index,
    }),
    []
  );
  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
  const renderFooter = useCallback(
    () =>
      isFetchingNextPage ? (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Loading more posts...
          </Text>
        </View>
      ) : null,
    [isFetchingNextPage, colors]
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Welcome back!
          </Text>
          <Text style={[styles.userName, { color: colors.textSecondary }]}>
            {user?.email?.split("@")[0] || "User"}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.profileButton,
              { backgroundColor: colors.backgroundCard },
            ]}
            onPress={goToProfile}
            accessibilityLabel="Go to profile"
            accessibilityHint="Double tap to navigate to your profile"
            accessibilityRole="button"
          >
            <Icon name="user-line" size={20} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Enhanced Header with Actions */}
      <View
        style={[
          styles.enhancedHeader,
          { backgroundColor: colors.backgroundSecondary },
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              {filter === "all" ? "Global Feed" : "My Posts"}
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: colors.textSecondary }]}
            >
              {filter === "all"
                ? "Discover amazing posts from the community"
                : "Your personal collection of thoughts and ideas"}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.createPostButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() => router.push("/create-post")}
            accessibilityLabel="Create new post"
            accessibilityHint="Double tap to create a new post"
            accessibilityRole="button"
          >
            <Icon name="add-line" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchInputContainer,
              {
                backgroundColor: colors.backgroundCard,
                borderColor: colors.border,
              },
            ]}
          >
            <Icon name="search-line" size={20} color={colors.textTertiary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search posts..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              accessibilityLabel="Search posts"
              accessibilityHint="Type to search for posts by content"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                style={[
                  styles.clearSearchButton,
                  { backgroundColor: colors.backgroundSecondary },
                ]}
                onPress={() => setSearchQuery("")}
                accessibilityLabel="Clear search"
                accessibilityHint="Double tap to clear search query"
              >
                <Icon name="close-line" size={16} color={colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Modern Filter Toggle */}
        <View
          style={[
            styles.filterContainer,
            { backgroundColor: colors.backgroundSecondary },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.filterTab,
              {
                backgroundColor: colors.backgroundCard,
                borderColor: colors.border,
              },
              filter === "all" && [
                styles.filterTabActive,
                {
                  backgroundColor: colors.primaryLight,
                  borderColor: colors.primary,
                },
              ],
            ]}
            onPress={() => setFilter("all")}
            accessibilityLabel="Show all posts"
            accessibilityHint="Double tap to view all posts from everyone"
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === "all" }}
          >
            <Icon
              name="home-4-line"
              size={16}
              color={filter === "all" ? colors.primary : colors.textTertiary}
            />
            <Text
              style={[
                styles.filterTabText,
                {
                  color:
                    filter === "all" ? colors.primary : colors.textSecondary,
                },
                filter === "all" && styles.filterTabTextActive,
              ]}
            >
              All Posts
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterTab,
              {
                backgroundColor: colors.backgroundCard,
                borderColor: colors.border,
              },
              filter === "mine" && [
                styles.filterTabActive,
                {
                  backgroundColor: colors.primaryLight,
                  borderColor: colors.primary,
                },
              ],
            ]}
            onPress={() => setFilter("mine")}
            accessibilityLabel="Show my posts"
            accessibilityHint="Double tap to view only your own posts"
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === "mine" }}
          >
            <Icon
              name="user-line"
              size={16}
              color={filter === "mine" ? colors.primary : colors.textTertiary}
            />
            <Text
              style={[
                styles.filterTabText,
                {
                  color:
                    filter === "mine" ? colors.primary : colors.textSecondary,
                },
                filter === "mine" && styles.filterTabTextActive,
              ]}
            >
              My Posts
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Posts List */}
      <View style={styles.postsContainer}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading posts...
            </Text>
          </View>
        ) : isError ? (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorTitle, { color: colors.error }]}>
              Something went wrong
            </Text>
            <Text
              style={[styles.errorMessage, { color: colors.textSecondary }]}
            >
              Failed to load posts
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={() => refetch()}
              accessibilityLabel="Retry loading posts"
              accessibilityHint="Double tap to try loading posts again"
              accessibilityRole="button"
            >
              <Text
                style={[styles.retryButtonText, { color: colors.textInverse }]}
              >
                Tap to retry
              </Text>
            </TouchableOpacity>
          </View>
        ) : posts.length > 0 ? (
          <FlatList
            data={posts}
            renderItem={({ item }: { item: Post }) => (
              <PostItem
                post={item}
                onDelete={deletePost}
                isOwnPost={item.author_id === user?.id}
              />
            )}
            keyExtractor={keyExtractor}
            getItemLayout={getItemLayout}
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            windowSize={10}
            initialNumToRender={5}
            contentContainerStyle={styles.listContainer}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.1}
            ListFooterComponent={renderFooter}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={handleRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Icon
                name="file-text-line"
                size={48}
                color={colors.textTertiary}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {filter === "mine" ? "No posts yet" : "No posts available"}
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              {filter === "mine"
                ? "Be the first to share something!"
                : "Check back later for new posts"}
            </Text>
            {filter === "mine" && (
              <TouchableOpacity
                style={[
                  styles.createFirstPostButton,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => router.push("/create-post")}
                accessibilityLabel="Create your first post"
                accessibilityHint="Double tap to create your first post"
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.createFirstPostButtonText,
                    { color: colors.textInverse },
                  ]}
                >
                  Create First Post
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: "700",
  },
  headerActions: {
    alignItems: "flex-end",
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  enhancedHeader: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  searchContainer: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontWeight: "500",
  },
  clearSearchButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerText: {
    flex: 1,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },

  createPostButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  postsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 16,
  },
  filterContainer: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 6,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  filterTabActive: {
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  filterTabTextActive: {
    fontWeight: "700",
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    fontWeight: "500",
  },
  errorContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 24,
  },
  retryButton: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 24,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  listContainer: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  footerLoader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 24,
  },
  footerText: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    marginBottom: 24,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
    maxWidth: 280,
  },
  createFirstPostButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 24,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  createFirstPostButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
