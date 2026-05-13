/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0EA5E9'; // Primary: Sky Blue
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#64748B',
    background: '#F0F9FF', // Watery light background
    tint: '#0EA5E9',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0EA5E9',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    secondary: '#06B6D4',
    waterPrimary: '#0074D9',
    waterSecondary: '#7FDBFF',
    glass: 'rgba(255, 255, 255, 0.6)',
    surface: '#FFFFFF',
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#020617', // Deep Navy/Slate 950
    tint: '#7FDBFF',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#7FDBFF',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    secondary: '#06B6D4',
    waterPrimary: '#0074D9',
    waterSecondary: '#7FDBFF',
    glass: 'rgba(255, 255, 255, 0.08)',
    surface: '#0F172A', // Slate 900
  },
};

export const Fonts = Platform.select({
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
