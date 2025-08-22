import {
  RealtimeChannel,
  RealtimePostgresChangesPayload,
} from "@supabase/supabase-js";
import { supabase } from "../supabase";
import { Like, PostWithLikes } from "../types/post";

export interface RealtimePostChange {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  newRecord: PostWithLikes | null;
  oldRecord: PostWithLikes | null;
}

export interface RealtimeLikeChange {
  eventType: "INSERT" | "DELETE";
  newRecord: Like | null;
  oldRecord: Like | null;
}

export interface RealtimeHandlers {
  onPostChange?: (change: RealtimePostChange) => void;
  onLikeChange?: (change: RealtimeLikeChange) => void;
}

class RealtimeService {
  private channels: Map<string, RealtimeChannel> = new Map();
  private handlers: RealtimeHandlers = {};

  constructor() {
    this.setupErrorHandling();
  }

  private setupErrorHandling() {
    // Note: In Supabase v2, realtime connection events are handled differently
    // We'll monitor connection status through the subscription callbacks instead
    console.log("Realtime service initialized");
  }

  /**
   * Subscribe to posts table changes
   */
  subscribeToPosts(handlers: RealtimeHandlers) {
    this.handlers = { ...this.handlers, ...handlers };

    // Subscribe to posts table changes
    const postsChannel = supabase
      .channel("posts_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "posts",
        },
        (payload: RealtimePostgresChangesPayload<PostWithLikes>) => {
          this.handlePostChange(payload);
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log("Subscribed to posts changes");
        } else if (status === "CHANNEL_ERROR") {
          console.error("Failed to subscribe to posts changes");
        }
      });

    this.channels.set("posts", postsChannel);
  }

  /**
   * Subscribe to likes table changes
   */
  subscribeToLikes(handlers: RealtimeHandlers) {
    this.handlers = { ...this.handlers, ...handlers };

    // Subscribe to likes table changes
    const likesChannel = supabase
      .channel("likes_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "likes",
        },
        (payload: RealtimePostgresChangesPayload<Like>) => {
          this.handleLikeChange(payload);
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log("Subscribed to likes changes");
        } else if (status === "CHANNEL_ERROR") {
          console.error("Failed to subscribe to likes changes");
        }
      });

    this.channels.set("likes", likesChannel);
  }

  /**
   * Handle post changes from realtime
   */
  private handlePostChange(
    payload: RealtimePostgresChangesPayload<PostWithLikes>
  ) {
    const change: RealtimePostChange = {
      eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
      newRecord: payload.new as PostWithLikes | null,
      oldRecord: payload.old as PostWithLikes | null,
    };

    if (this.handlers.onPostChange) {
      this.handlers.onPostChange(change);
    }
  }

  /**
   * Handle like changes from realtime
   */
  private handleLikeChange(payload: RealtimePostgresChangesPayload<Like>) {
    const change: RealtimeLikeChange = {
      eventType: payload.eventType as "INSERT" | "DELETE",
      newRecord: payload.new as Like | null,
      oldRecord: payload.old as Like | null,
    };

    if (this.handlers.onLikeChange) {
      this.handlers.onLikeChange(change);
    }
  }

  /**
   * Unsubscribe from all channels
   */
  unsubscribe() {
    this.channels.forEach((channel, key) => {
      console.log(`Unsubscribing from ${key} channel`);
      supabase.removeChannel(channel);
    });
    this.channels.clear();
    this.handlers = {};
  }

  /**
   * Unsubscribe from specific channel
   */
  unsubscribeFromChannel(channelName: string) {
    const channel = this.channels.get(channelName);
    if (channel) {
      console.log(`Unsubscribing from ${channelName} channel`);
      supabase.removeChannel(channel);
      this.channels.delete(channelName);
    }
  }

  /**
   * Get current subscription status
   */
  getSubscriptionStatus() {
    const status: Record<string, string> = {};
    this.channels.forEach((channel, key) => {
      status[key] = channel.subscribeStatus;
    });
    return status;
  }
}

export const realtimeService = new RealtimeService();
