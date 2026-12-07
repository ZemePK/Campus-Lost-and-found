// Skeleton.js
// Pulsing placeholder cards shown while the first load is in progress.

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

export default function Skeleton() {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={[styles.card, { opacity: pulse }]}>
          <View style={styles.tile} />
          <View style={styles.lines}>
            <View style={[styles.line, { width: '35%' }]} />
            <View style={[styles.line, { width: '80%', height: 16 }]} />
            <View style={[styles.line, { width: '55%' }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tile: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  lines: { flex: 1, gap: 10, justifyContent: 'center' },
  line: { height: 10, borderRadius: 6, backgroundColor: colors.surfaceAlt },
});
