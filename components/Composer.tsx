import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { z } from "zod";
import { useAuth } from "../lib/auth-context";
import { useMutatePost } from "../lib/hooks/useMutatePost";

const postSchema = z.object({
  content: z
    .string()
    .min(1, "Post cannot be empty")
    .max(280, "Post must be 280 characters or less"),
});

type PostFormData = z.infer<typeof postSchema>;

interface ComposerProps {
  onPostCreated?: () => void;
  onCancel?: () => void;
}

export function Composer({ onPostCreated, onCancel }: ComposerProps) {
  const [content, setContent] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const { user } = useAuth();
  const { createPost, isCreatingPost, error } = useMutatePost();

  const handleSubmit = async () => {
    try {
      // Clear previous validation errors
      setValidationError(null);

      // Validate with Zod
      const validatedData = postSchema.parse({ content });

      // Create post
      await createPost(validatedData);

      // Clear form and call success callback
      setContent("");
      onPostCreated?.();
    } catch (err) {
      if (err instanceof z.ZodError) {
        setValidationError(err.errors[0].message);
      } else {
        Alert.alert("Error", "Failed to create post. Please try again.");
      }
    }
  };

  const handleCancel = () => {
    if (content.trim()) {
      Alert.alert(
        "Discard Post?",
        "You have unsaved changes. Are you sure you want to discard them?",
        [
          { text: "Keep Editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => {
              setContent("");
              onCancel?.();
            },
          },
        ]
      );
    } else {
      onCancel?.();
    }
  };

  const characterCount = content.length;
  const isOverLimit = characterCount > 280;
  const isNearLimit = characterCount > 250;
  const canSubmit =
    content.trim().length > 0 && !isOverLimit && !isCreatingPost;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Create Post</Text>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!canSubmit}
          style={[styles.postButton, !canSubmit && styles.postButtonDisabled]}
        >
          <Text
            style={[
              styles.postButtonText,
              !canSubmit && styles.postButtonTextDisabled,
            ]}
          >
            {isCreatingPost ? "Posting..." : "Post"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="What's happening?"
          placeholderTextColor="#666"
          value={content}
          onChangeText={setContent}
          multiline
          autoFocus
          maxLength={280}
          textAlignVertical="top"
        />

        {validationError && (
          <Text style={styles.errorText}>{validationError}</Text>
        )}

        <View style={styles.footer}>
          <View style={styles.characterCount}>
            <Text
              style={[
                styles.characterCountText,
                isNearLimit && styles.characterCountWarning,
                isOverLimit && styles.characterCountError,
              ]}
            >
              {characterCount}/280
            </Text>
          </View>
        </View>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorMessage}>
            {error.message || "Failed to create post"}
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelButtonText: {
    color: "#007AFF",
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  postButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  postButtonDisabled: {
    backgroundColor: "#ccc",
  },
  postButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  postButtonTextDisabled: {
    color: "#999",
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    color: "#333",
    textAlignVertical: "top",
    padding: 0,
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 14,
    marginTop: 8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  characterCount: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#f0f0f0",
  },
  characterCountText: {
    fontSize: 14,
    color: "#666",
  },
  characterCountWarning: {
    color: "#FF9500",
  },
  characterCountError: {
    color: "#FF3B30",
  },
  errorContainer: {
    backgroundColor: "#FFE5E5",
    margin: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FF3B30",
  },
  errorMessage: {
    color: "#FF3B30",
    fontSize: 14,
    textAlign: "center",
  },
});
