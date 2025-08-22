import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-remix-icon";
import { useTheme } from "../lib/contexts/ThemeContext";
import { ThemeMode } from "../lib/design-tokens/theme";

interface ThemeToggleProps {
  onThemeChange?: (mode: ThemeMode) => void;
}

export function ThemeToggle({ onThemeChange }: ThemeToggleProps) {
  const { themeMode, setThemeMode, currentTheme } = useTheme();

  const handleThemeChange = async (mode: ThemeMode) => {
    await setThemeMode(mode);
    onThemeChange?.(mode);
  };

  const getThemeIcon = (mode: ThemeMode) => {
    switch (mode) {
      case "light":
        return "sun-line";
      case "dark":
        return "moon-line";
      case "system":
        return "computer-line";
      default:
        return "computer-line";
    }
  };

  const getThemeLabel = (mode: ThemeMode) => {
    switch (mode) {
      case "light":
        return "Light";
      case "dark":
        return "Dark";
      case "system":
        return "System";
      default:
        return "System";
    }
  };

  const getThemeDescription = (mode: ThemeMode) => {
    switch (mode) {
      case "light":
        return "Always use light theme";
      case "dark":
        return "Always use dark theme";
      case "system":
        return "Follow system preference";
      default:
        return "Follow system preference";
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: currentTheme.colors.background.card },
      ]}
    >
      <Text style={[styles.title, { color: currentTheme.colors.text.primary }]}>
        Theme
      </Text>
      <Text
        style={[styles.subtitle, { color: currentTheme.colors.text.secondary }]}
      >
        Choose your preferred appearance
      </Text>

      <View style={styles.optionsContainer}>
        {(["light", "dark", "system"] as ThemeMode[]).map((mode) => {
          const isActive = themeMode === mode;
          const iconName = getThemeIcon(mode);
          const label = getThemeLabel(mode);
          const description = getThemeDescription(mode);

          return (
            <TouchableOpacity
              key={mode}
              style={[
                styles.option,
                {
                  backgroundColor: isActive
                    ? currentTheme.colors.primary[100]
                    : currentTheme.colors.background.secondary,
                  borderColor: isActive
                    ? currentTheme.colors.primary[300]
                    : currentTheme.colors.border.secondary,
                },
              ]}
              onPress={() => handleThemeChange(mode)}
              accessibilityLabel={`Switch to ${label.toLowerCase()} theme`}
              accessibilityHint={`Double tap to use ${label.toLowerCase()} theme`}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <View style={styles.optionContent}>
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: isActive
                        ? currentTheme.colors.primary[200]
                        : currentTheme.colors.background.tertiary,
                    },
                  ]}
                >
                  <Icon
                    name={iconName}
                    size={20}
                    color={
                      isActive
                        ? currentTheme.colors.primary[600]
                        : currentTheme.colors.text.tertiary
                    }
                  />
                </View>

                <View style={styles.textContainer}>
                  <Text
                    style={[
                      styles.optionLabel,
                      {
                        color: isActive
                          ? currentTheme.colors.primary[700]
                          : currentTheme.colors.text.primary,
                        fontWeight: isActive ? "600" : "500",
                      },
                    ]}
                  >
                    {label}
                  </Text>
                  <Text
                    style={[
                      styles.optionDescription,
                      {
                        color: isActive
                          ? currentTheme.colors.primary[600]
                          : currentTheme.colors.text.secondary,
                      },
                    ]}
                  >
                    {description}
                  </Text>
                </View>

                {isActive && (
                  <View
                    style={[
                      styles.checkmark,
                      { backgroundColor: currentTheme.colors.primary[500] },
                    ]}
                  >
                    <Icon name="check-line" size={16} color="white" />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 20,
    marginVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
  },
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
