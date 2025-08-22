import { useTheme } from "../contexts/ThemeContext";

export function useThemeColors() {
  const { currentTheme, isDark } = useTheme();

  return {
    // Background colors
    background: currentTheme.colors.background.primary,
    backgroundSecondary: currentTheme.colors.background.secondary,
    backgroundCard: currentTheme.colors.background.card,

    // Text colors
    text: currentTheme.colors.text.primary,
    textSecondary: currentTheme.colors.text.secondary,
    textTertiary: currentTheme.colors.text.tertiary,
    textInverse: currentTheme.colors.text.inverse,

    // Primary colors
    primary: currentTheme.colors.primary[500],
    primaryLight: currentTheme.colors.primary[100],
    primaryDark: currentTheme.colors.primary[700],

    // Border colors
    border: currentTheme.colors.border.primary,
    borderSecondary: currentTheme.colors.border.secondary,

    // Semantic colors
    success: currentTheme.colors.success,
    warning: currentTheme.colors.warning,
    error: currentTheme.colors.error,
    info: currentTheme.colors.info,

    // Utility
    isDark,
    theme: currentTheme,
  };
}
