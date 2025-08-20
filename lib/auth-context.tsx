import { Session, User } from "@supabase/supabase-js";
import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  handleMagicLinkCallback: (
    url: string
  ) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Deep link handling moved to magic-link-handler.tsx for better control

    return () => {
      authSubscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, username: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        },
      },
    });
    if (error) throw error;
  };

  const signInWithMagicLink = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: "microfeed://login",
      },
    });
    if (error) throw error;
  };

  const handleMagicLinkCallback = async (
    url: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log("Processing magic link URL:", url);

      // Handle different URL formats that Supabase might send
      let urlObj: URL;
      try {
        urlObj = new URL(url);
      } catch (urlError) {
        console.error("Invalid URL format:", url);
        return {
          success: false,
          error: "Invalid magic link format",
        };
      }

      // Extract parameters from the URL (both query params and fragments)
      let token = urlObj.searchParams.get("access_token");
      let refreshToken = urlObj.searchParams.get("refresh_token");
      let error = urlObj.searchParams.get("error");
      let errorDescription = urlObj.searchParams.get("error_description");
      let type = urlObj.searchParams.get("type");

      // If not found in query params, check the fragment
      if (!token && urlObj.hash) {
        const fragmentParams = new URLSearchParams(urlObj.hash.substring(1));
        token = token || fragmentParams.get("access_token");
        refreshToken = refreshToken || fragmentParams.get("refresh_token");
        error = error || fragmentParams.get("error");
        errorDescription =
          errorDescription || fragmentParams.get("error_description");
        type = type || fragmentParams.get("type");
      }

      console.log("Extracted params:", {
        token: !!token,
        refreshToken: !!refreshToken,
        error,
        errorDescription,
        type,
      });

      if (error) {
        return {
          success: false,
          error: errorDescription || error,
        };
      }

      // Handle different magic link types
      if (type === "recovery" || type === "signup") {
        // For recovery and signup, we need to handle the flow differently
        console.log("Handling recovery/signup flow");
        // You might want to redirect to a password reset or email verification screen
        return {
          success: false,
          error: "Please complete the recovery/signup process in your browser",
        };
      }

      if (!token) {
        console.error("No access token found in URL params");
        console.log(
          "Available params:",
          Object.fromEntries(urlObj.searchParams.entries())
        );
        return {
          success: false,
          error: "No access token found in magic link",
        };
      }

      // Set the session manually with the tokens from the URL
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.setSession({
          access_token: token,
          refresh_token: refreshToken || "",
        });

        if (sessionError) {
          console.error("Session error:", sessionError);
          return {
            success: false,
            error: sessionError.message,
          };
        }

        if (session) {
          console.log("Session created successfully:", session.user.email);
          setSession(session);
          setUser(session.user);

          // The route layouts will handle navigation automatically
          console.log("User authenticated successfully");

          return { success: true };
        } else {
          return {
            success: false,
            error: "Failed to create session from magic link",
          };
        }
      } catch (verifyError: any) {
        console.error("Token verification error:", verifyError);
        return {
          success: false,
          error: verifyError.message || "Failed to verify magic link token",
        };
      }
    } catch (err: any) {
      console.error("Magic link processing error:", err);
      return {
        success: false,
        error: err.message || "Failed to process magic link",
      };
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signIn,
        signUp,
        signInWithMagicLink,
        handleMagicLinkCallback,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
