import NetInfo from "@react-native-community/netinfo";
import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { Stack } from "expo-router";
import React from "react";
import "react-native-gesture-handler";
import { Toast } from "../components/Toast";
import { AuthProvider } from "../lib/auth-context";
import { ThemeProvider } from "../lib/contexts/ThemeContext";
import { ToastProvider, useToast } from "../lib/contexts/ToastContext";
import { MagicLinkHandler } from "../lib/magic-link-handler";

// Configure onlineManager for React Native
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});

// Initialize QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
    },
  },
});

function AppContent() {
  const { toast, hideToast } = useToast();

  return (
    <>
      <MagicLinkHandler />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="create-post" />
      </Stack>

      {/* Global Toast Notification */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
