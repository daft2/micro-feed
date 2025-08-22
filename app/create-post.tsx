import { useRouter } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Composer } from "../components/Composer";

export default function CreatePostScreen() {
  const router = useRouter();

  const handlePostCreated = () => {
    // Navigate back to feed after successful post creation
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Composer onPostCreated={handlePostCreated} onCancel={handleCancel} />
    </SafeAreaView>
  );
}
