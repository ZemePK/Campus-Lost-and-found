// Filter tabs with a gradient pill that slides to the selected option.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, gradients, radius } from '../theme';

const PAD = 4;

export default function SegmentedControl({ options, value, onChange }) {
  const [width, setWidth] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const segmentWidth = width ? (width - PAD * 2) / options.length : 0;

  useEffect(() => {
    if (!segmentWidth) return;
    Animated.spring(x, { toValue: index * segmentWidth, useNativeDriver: true, speed: 18, bounciness: 6 }).start();
  }, [index, segmentWidth]);

  return (
    <View style={styles.track} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {segmentWidth > 0 && (
        <Animated.View style={[styles.indicator, { width: segmentWidth, transform: [{ translateX: x }] }]}>
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}

      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            style={styles.segment}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              Haptics.selectionAsync();
              onChange(option.key);
            }}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
            <Text style={[styles.count, selected && styles.countSelected]}>{option.count}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    marginHorizontal: 20,
    padding: PAD,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  indicator: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: radius.md - 4,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
  },
  label: { fontSize: 14, fontWeight: '700', color: colors.muted },
  labelSelected: { color: '#fff' },
  count: { fontSize: 12.5, fontWeight: '600', color: colors.muted },
  countSelected: { color: 'rgba(255,255,255,0.8)' },
});
