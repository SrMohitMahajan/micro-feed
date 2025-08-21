import React, { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Post } from "@/types";
import { useTheme } from "@/theme";
import { useLike } from "@/hooks/useLike";
import { useDeletePost } from "@/hooks/useMutatePost";
import { useAuth } from "@/hooks/useAuth";

interface PostItemProps {
  post: Post;
}

export const PostItem = memo(({ post }: PostItemProps) => {
  const theme = useTheme();
  const { user } = useAuth();
  const likeMutation = useLike();
  const deleteMutation = useDeletePost();

  const handleLike = () => {
    likeMutation.mutate({ postId: post.id, isLiked: post.is_liked || false });
  };

  const handleDelete = () => {
    Alert.alert("Delete Post", "Are you sure you want to delete this post?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteMutation.mutate(post.id),
      },
    ]);
  };

  const isOwnPost = user?.id === post.author_id;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      <View style={styles.header}>
        <Text style={[styles.username, { color: theme.colors.text }]}>
          {post.author?.username || "Unknown User"}
        </Text>
        <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
          {new Date(post.created_at).toLocaleDateString()}
        </Text>
      </View>

      <Text style={[styles.content, { color: theme.colors.text }]}>
        {post.content}
      </Text>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.likeButton}
          onPress={handleLike}
          disabled={likeMutation.isPending}
          accessibilityLabel={post.is_liked ? "Unlike post" : "Like post"}
        >
          <Text
            style={[
              styles.likeText,
              {
                color: post.is_liked
                  ? theme.colors.like
                  : theme.colors.textSecondary,
              },
            ]}
          >
            ♥ {post.likes_count || 0}
          </Text>
        </TouchableOpacity>

        {isOwnPost && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={deleteMutation.isPending}
            accessibilityLabel="Delete post"
          >
            <Text style={[styles.deleteText, { color: theme.colors.error }]}>
              Delete
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  username: {
    fontSize: 16,
    fontWeight: "600",
  },
  timestamp: {
    fontSize: 12,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  likeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    minHeight: 44,
    justifyContent: "center",
  },
  likeText: {
    fontSize: 16,
    fontWeight: "500",
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    minHeight: 44,
    justifyContent: "center",
  },
  deleteText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
