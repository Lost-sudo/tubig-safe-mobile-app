import React from 'react';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}

export function GlassCard({ children, style, intensity = 30 }: GlassCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  
  return (
    <BlurView
      intensity={intensity}
      tint={colorScheme === 'dark' ? 'dark' : 'light'}
      style={[
        styles.glass, 
        { 
          backgroundColor: Colors[colorScheme].glass,
          borderColor: colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'
        }, 
        style
      ]}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    padding: 16,
  },
});
