import { useRouter } from "expo-router";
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
import { useAuth } from "../../lib/auth-context";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isMagicLink, setIsMagicLink] = useState(false);
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const { signIn, signUp, signInWithMagicLink } = useAuth();
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || (isSignUp && !username) || (!isMagicLink && !password)) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password, username);
        Alert.alert(
          "Success",
          "Account created! Please check your email to verify your account."
        );
      } else if (isMagicLink) {
        await signInWithMagicLink(email);
        setMagicLinkSent(true);
        Alert.alert(
          "Magic Link Sent!",
          "Check your email for a sign-in link. Click the link to automatically sign in.",
          [
            {
              text: "OK",
              onPress: () => {
                // Keep the magic link sent state for better UX
              },
            },
          ]
        );
      } else {
        await signIn(email, password);
        router.replace("/profile");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = () => {
    if (isSignUp) {
      return email && password && username;
    }
    if (isMagicLink) {
      return email;
    }
    return email && password;
  };

  const resetMagicLinkState = () => {
    setMagicLinkSent(false);
    setIsMagicLink(false);
    setPassword("");
  };

  if (magicLinkSent) {
    return (
      <View style={styles.container}>
        <View style={styles.magicLinkSentContainer}>
          <Text style={styles.magicLinkTitle}>Check Your Email!</Text>
          <Text style={styles.magicLinkSubtitle}>
            We've sent a magic link to:
          </Text>
          <Text style={styles.emailText}>{email}</Text>
          <Text style={styles.magicLinkInstructions}>
            Click the link in your email to automatically sign in to your app.
          </Text>
          <Text style={styles.magicLinkNote}>
            You can close this app and return after clicking the email link.
          </Text>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={async () => {
              try {
                setLoading(true);
                await signInWithMagicLink(email);
                Alert.alert("Magic Link Resent!", "Check your email again.");
              } catch (error: any) {
                Alert.alert("Error", error.message);
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            <Text style={styles.resendButtonText}>
              {loading ? "Sending..." : "Resend Magic Link"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={resetMagicLinkState}
          >
            <Text style={styles.backButtonText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.form}>
        <Text style={styles.title}>
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Text>

        {isSignUp && (
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {!isMagicLink && (
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
        )}

        {!isSignUp && (
          <TouchableOpacity
            style={styles.magicLinkToggle}
            onPress={() => setIsMagicLink(!isMagicLink)}
          >
            <Text style={styles.magicLinkText}>
              {isMagicLink ? "Use Password Instead" : "Use Magic Link Instead"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            (!canSubmit() || loading) && styles.buttonDisabled,
          ]}
          onPress={handleAuth}
          disabled={!canSubmit() || loading}
        >
          <Text style={styles.buttonText}>
            {loading
              ? "Loading..."
              : isSignUp
              ? "Sign Up"
              : isMagicLink
              ? "Send Magic Link"
              : "Sign In"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchButton}
          onPress={() => {
            setIsSignUp(!isSignUp);
            setIsMagicLink(false);
            setPassword("");
            setMagicLinkSent(false);
          }}
        >
          <Text style={styles.switchText}>
            {isSignUp
              ? "Already have an account? Sign In"
              : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  form: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
  },
  input: {
    backgroundColor: "white",
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  magicLinkToggle: {
    alignSelf: "center",
    marginBottom: 20,
    paddingVertical: 10,
  },
  magicLinkText: {
    color: "#007AFF",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
  switchButton: {
    marginTop: 20,
    paddingVertical: 10,
  },
  switchText: {
    textAlign: "center",
    color: "#007AFF",
    fontSize: 16,
  },
  magicLinkSentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  magicLinkTitle: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  magicLinkSubtitle: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 10,
    color: "#666",
  },
  emailText: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
    color: "#007AFF",
  },
  magicLinkInstructions: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 15,
    color: "#333",
    lineHeight: 22,
  },
  magicLinkNote: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 30,
    color: "#666",
    fontStyle: "italic",
  },
  resendButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginBottom: 15,
  },
  resendButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  backButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  backButtonText: {
    color: "#007AFF",
    fontSize: 16,
    textDecorationLine: "underline",
  },
});
