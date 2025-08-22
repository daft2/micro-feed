import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "../auth-context";
import { realtimeService } from "../services/realtime";

interface RealtimeContextType {
  isConnected: boolean;
  connectionStatus: Record<string, string>;
  subscribeToPosts: () => void;
  subscribeToLikes: () => void;
  unsubscribe: () => void;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(
  undefined
);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    Record<string, string>
  >({});

  // Update connection status
  const updateConnectionStatus = () => {
    const status = realtimeService.getSubscriptionStatus();
    setConnectionStatus(status);
    setIsConnected(Object.values(status).some((s) => s === "SUBSCRIBED"));
  };

  // Subscribe to posts changes
  const subscribeToPosts = () => {
    if (!user) return;

    realtimeService.subscribeToPosts({
      onPostChange: (change) => {
        console.log("🔄 Realtime post change:", change);
        // Cache updates will be handled by individual hooks
      },
    });

    updateConnectionStatus();
  };

  // Subscribe to likes changes
  const subscribeToLikes = () => {
    if (!user) return;

    realtimeService.subscribeToLikes({
      onLikeChange: (change) => {
        console.log("🔄 Realtime like change:", change);
        // Cache updates will be handled by individual hooks
      },
    });

    updateConnectionStatus();
  };

  // Unsubscribe from all channels
  const unsubscribe = () => {
    realtimeService.unsubscribe();
    updateConnectionStatus();
  };

  // Note: We're not automatically subscribing here anymore
  // Individual hooks will handle their own subscriptions
  useEffect(() => {
    // Just update connection status
    updateConnectionStatus();
  }, [user]);

  // Update status periodically
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(updateConnectionStatus, 5000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <RealtimeContext.Provider
      value={{
        isConnected,
        connectionStatus,
        subscribeToPosts,
        subscribeToLikes,
        unsubscribe,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error("useRealtime must be used within a RealtimeProvider");
  }
  return context;
}
