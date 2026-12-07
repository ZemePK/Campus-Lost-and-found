import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

// Placeholder cards shown during the first load.
export default function Skeleton() {
  const pulse = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View>
      {[0, 1, 2, 3].map((i) => (
        <Animated.View key={i} style={[styles.card, { opacity: pulse }]}>
          <View style={styles.art} />
          <View style={styles.lines}>
            <View style={[styles.line, { width: '30%' }]} />
            <View style={[styles.line, { width: '85%', height: 14 }]} />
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
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  art: { width: 76, height: 76, borderRadius: 23, backgroundColor: colors.surfaceAlt },
  lines: { flex: 1, justifyContent: 'center', gap: 11 },
  line: { height: 10, borderRadius: 5, backgroundColor: colors.surfaceAlt },
});
