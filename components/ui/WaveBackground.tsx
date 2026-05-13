import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');

export function WaveBackground() {
  const colorScheme = useColorScheme() ?? 'light';
  
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg height="300" width={width} viewBox={`0 0 ${width} 300`} style={styles.svg}>
        <Path
          d={`M 0 0 V 220 Q ${width/4} 260, ${width/2} 220 T ${width} 220 V 0 Z`}
          fill={Colors[colorScheme].waterPrimary}
          opacity={0.08}
        />
        <Path
          d={`M 0 0 V 180 Q ${width/4} 220, ${width/2} 180 T ${width} 180 V 0 Z`}
          fill={Colors[colorScheme].waterPrimary}
          opacity={0.12}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: -1,
  },
  svg: {
    position: 'absolute',
    top: 0,
  },
});
