// States.js
// The two "nothing to show" screens: an empty list and a connection error.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';
import PressableScale from './PressableScale';

export function EmptyState({ filtered }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>{filtered ? '🔎' : '🎒'}</Text>
      <Text style={styles.title}>{filtered ? 'No matches' : 'Nothing here yet'}</Text>
      <Text style={styles.text}>
        {filtered
          ? 'Try a different search or switch the filter.'
          : 'Lost or found something? Tap "Report item" and be the first to post.'}
      </Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>📡</Text>
      <Text style={styles.title}>Can't connect</Text>
      <Text style={styles.text}>{message}</Text>
      <PressableScale onPress={onRetry} haptic style={styles.button}>
        <Text style={styles.buttonText}>Try again</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 48 },
  emoji: { fontSize: 54, marginBottom: 14 },
  title: { color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 8 },
  text: { color: colors.muted, fontSize: 14.5, lineHeight: 21, textAlign: 'center' },
  button: {
    marginTop: 22,
    backgroundColor: colors.brand,
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: radius.pill,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
