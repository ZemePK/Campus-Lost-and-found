// Banner that slides in from the top and hides itself.
// Usage: <Toast toast={{ message: 'Saved', kind: 'success' | 'error' }} onHide={() => ...} />

import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StatusBar, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';

export default function Toast({ toast, onHide }) {
  const y = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    if (!toast) return undefined;
    Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start();
    const timer = setTimeout(() => {
      Animated.timing(y, { toValue: -160, duration: 200, useNativeDriver: true }).start(() => onHide());
    }, 2800);
    return () => {
      clearTimeout(timer);
      y.stopAnimation();
    };
  }, [toast]);

  if (!toast) return null;
  const isError = toast.kind === 'error';
  const tint = isError ? colors.danger : colors.success;

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { borderColor: tint, transform: [{ translateY: y }] }]}
    >
      <Ionicons name={isError ? 'alert-circle' : 'checkmark-circle'} size={22} color={tint} />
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: colors.surfaceAlt,
    ...shadow,
  },
  text: { flex: 1, color: colors.text, fontSize: 14.5, fontWeight: '600' },
});
