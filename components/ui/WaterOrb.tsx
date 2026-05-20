import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withTiming, 
  Easing 
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');
const ORB_SIZE = width * 0.55;

export function WaterOrb({ level, percentage }: { level?: number; percentage?: number }) {
  const colorScheme = useColorScheme() ?? 'light';
  const wave1Anim = useSharedValue(0);
  const wave2Anim = useSharedValue(0);

  const resolvedLevel = level ?? (percentage != null ? 0.1 + (percentage / 100) * 0.85 : 0.1);

  useEffect(() => {
    wave1Anim.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.linear }),
      -1,
      true
    );
    wave2Anim.value = withRepeat(
      withTiming(1, { duration: 4500, easing: Easing.linear }),
      -1,
      true
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wave1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: wave1Anim.value * -ORB_SIZE },
      { translateY: (1 - resolvedLevel) * ORB_SIZE }
    ],
  }));

  const wave2Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: wave2Anim.value * -ORB_SIZE },
      { translateY: (1 - resolvedLevel) * ORB_SIZE }
    ],
  }));

  const getStatusColor = () => {
    if (percentage == null) return Colors[colorScheme].textSecondary;
    if (percentage >= 80) return Colors[colorScheme].success;
    if (percentage >= 50) return Colors[colorScheme].warning;
    return Colors[colorScheme].danger;
  };

  return (
    <View style={[styles.outerGlow, { shadowColor: getStatusColor() }]}>
      <View style={[styles.container, { borderColor: getStatusColor() + '60' }]}>
        <View style={styles.orb}>
          {/* Wave 2 (Background wave) */}
          <Animated.View style={[styles.waveContainer, wave2Style]}>
            <Wave color={Colors[colorScheme].waterPrimary} opacity={0.4} />
          </Animated.View>
          
          {/* Wave 1 (Foreground wave) */}
          <Animated.View style={[styles.waveContainer, wave1Style]}>
            <Wave color={Colors[colorScheme].waterPrimary} opacity={0.8} />
          </Animated.View>

          {/* Reflections/Highlights */}
          <View style={styles.highlight} />
        </View>
      </View>
    </View>
  );
}

function Wave({ color, opacity }: { color: string; opacity: number }) {
  return (
    <Svg height={ORB_SIZE} width={ORB_SIZE * 2} viewBox={`0 0 ${ORB_SIZE * 2} ${ORB_SIZE}`}>
      <Defs>
        <LinearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <Stop offset="100%" stopColor={color} stopOpacity={opacity * 0.5} />
        </LinearGradient>
      </Defs>
      <Path
        d={`M 0 ${ORB_SIZE/15} Q ${ORB_SIZE/4} 0, ${ORB_SIZE/2} ${ORB_SIZE/15} T ${ORB_SIZE} ${ORB_SIZE/15} T ${ORB_SIZE*1.5} ${ORB_SIZE/15} T ${ORB_SIZE*2} ${ORB_SIZE/15} V ${ORB_SIZE} H 0 Z`}
        fill="url(#grad)"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  outerGlow: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
  },
  container: {
    width: ORB_SIZE + 24,
    height: ORB_SIZE + 24,
    borderRadius: (ORB_SIZE + 24) / 2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  orb: {
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: 'rgba(0, 116, 217, 0.05)',
    overflow: 'hidden',
    position: 'relative',
  },
  waveContainer: {
    position: 'absolute',
    left: 0,
    width: ORB_SIZE * 2,
  },
  highlight: {
    position: 'absolute',
    top: ORB_SIZE * 0.1,
    left: ORB_SIZE * 0.2,
    width: ORB_SIZE * 0.4,
    height: ORB_SIZE * 0.15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: ORB_SIZE,
    transform: [{ rotate: '-15deg' }],
  },
});
