import * as Linking from "expo-linking";
import { useEffect } from "react";
import { useAuth } from "./auth-context";

export function useMagicLinkHandler() {
  const { handleMagicLinkCallback } = useAuth();

  useEffect(() => {
    // Handle deep links for magic link authentication
    const handleDeepLink = async (url: string) => {
      console.log("Magic link handler - Deep link received:", url);

      // Only process if this is clearly a magic link with tokens or specific parameters
      const isMagicLink =
        url.includes("access_token") ||
        url.includes("refresh_token") ||
        url.includes("error=") ||
        url.includes("type=magiclink") ||
        url.includes("type=recovery") ||
        url.includes("type=signup") ||
        (url.includes("#") && url.includes("token"));

      if (isMagicLink) {
        console.log("Processing magic link");
        const result = await handleMagicLinkCallback(url);
        if (result.success) {
          console.log("Magic link authentication successful");
        } else {
          console.error("Magic link authentication failed:", result.error);
        }
      } else {
        console.log("URL is not a magic link, ignoring");
      }
    };

    // Listen for incoming links
    const linkingSubscription = Linking.addEventListener("url", (event) => {
      handleDeepLink(event.url);
    });

    // Handle initial URL if app was opened from a link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => {
      linkingSubscription.remove();
    };
  }, [handleMagicLinkCallback]);
}

// Component version that you can add to specific screens
export function MagicLinkHandler() {
  useMagicLinkHandler();
  return null;
}
