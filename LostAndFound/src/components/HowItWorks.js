// A dismissible three-step guide shown above the list.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

const STEPS = [
  { icon: 'create-outline', title: 'Report', text: 'Post what you lost or found.' },
  { icon: 'chatbubbles-outline', title: 'Connect', text: 'Call or message the poster.' },
  { icon: 'checkmark-done-outline', title: 'Resolve', text: 'Close the report once returned.' },
];

export default function HowItWorks({ onDismiss }) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.heading}>How it works</Text>
        <Pressable onPress={onDismiss} hitSlop={12} accessibilityLabel="Dismiss how it works">
          <Ionicons name="close" size={18} color={colors.muted} />
        </Pressable>
      </View>

      <View style={styles.steps}>
        {STEPS.map((step, i) => (
          <View key={step.title} style={styles.step}>
            <View style={styles.badge}>
              <Ionicons name={step.icon} size={20} color={colors.text} />
              <Text style={styles.number}>{i + 1}</Text>
            </View>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { fontSize: 15, fontWeight: '700', color: colors.text },
  steps: { flexDirection: 'row', gap: 12, marginTop: 14 },
  step: { flex: 1 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  number: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    overflow: 'hidden',
    textAlign: 'center',
    lineHeight: 18,
    fontSize: 11,
    fontWeight: '800',
    color: '#fff',
    backgroundColor: colors.brand,
  },
  stepTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  stepText: { fontSize: 12.5, lineHeight: 18, color: colors.textSoft, marginTop: 2 },
});
