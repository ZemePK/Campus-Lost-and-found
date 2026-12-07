// Toast.js
// A small banner that slides in from the top and disappears by itself.
// Usage: <Toast toast={{ message: 'Hi', kind: 'success' | 'error' }} onHide={() => ...} />

import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StatusBar, StyleSheet, Text } from 'react-native';
import { colors, radius, shadow } from '../theme';

export default function Toast({ toast, onHide }) {
  const y = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    if (!toast) return undefined;
    Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 8 }).start();
    const timer = setTimeout(() => {
      Animated.timing(y, { toValue: -160, duration: 220, useNativeDriver: true }).start(() => onHide());
    }, 2800);
    return () => {
      clearTimeout(timer);
      y.stopAnimation();
    };
  }, [toast]);

  if (!toast) return null;
  const isError = toast.kind === 'error';

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toast,
        isError ? styles.error : styles.success,
        { transform: [{ translateY: y }] },
      ]}
    >
      <Text style={styles.text}>{toast.message}</Text>
    </Animated.View>
  );
}

const topInset = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 56;

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: topInset,
    left: 20,
    right: 20,
    zIndex: 50,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    borderWidth: 1,
    ...shadow,
  },
  success: { backgroundColor: '#12352C', borderColor: colors.found },
  error: { backgroundColor: '#3A1B22', borderColor: colors.lost },
  text: { color: colors.text, fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
