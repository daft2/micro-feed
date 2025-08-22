import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Icon from "react-native-remix-icon";
import { useRealtime } from "../lib/contexts/RealtimeContext";
import { useThemeColors } from "../lib/hooks/useThemeColors";

export function RealtimeStatus() {
  const colors = useThemeColors();

  // Try to use realtime context, but don't crash if it's not available
  let isConnected = false;
  let connectionStatus: Record<string, string> = {};

  try {
    const realtime = useRealtime();
    isConnected = realtime.isConnected;
    connectionStatus = realtime.connectionStatus;
  } catch (error) {
    // Context not available, just return null
    return null;
  }

  if (!isConnected) {
    return null; // Don't show anything if not connected
  }

  return (
    <View
      style={[styles.container, { backgroundColor: colors.backgroundCard }]}
    >
      <View style={styles.statusRow}>
        <Icon name="wifi-line" size={16} color={colors.success} />
        <Text style={[styles.statusText, { color: colors.textSecondary }]}>
          Realtime Connected
        </Text>
      </View>

      {Object.entries(connectionStatus).map(([channel, status]) => (
        <View key={channel} style={styles.channelRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  status === "SUBSCRIBED" ? colors.success : colors.warning,
              },
            ]}
          />
          <Text style={[styles.channelText, { color: colors.textTertiary }]}>
            {channel}: {status}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 20,
    marginVertical: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 6,
  },
  channelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  channelText: {
    fontSize: 10,
    fontFamily: "monospace",
  },
});
