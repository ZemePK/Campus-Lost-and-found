import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, display, gradients, radius } from '../theme';
import PressableScale from './PressableScale';

function Message({ icon, title, text, actionLabel, onAction }) {
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconCircle}>
        <Ionicons name={icon} size={30} color="#fff" />
      </LinearGradient>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      {!!onAction && (
        <PressableScale haptic onPress={onAction} style={styles.button}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </PressableScale>
      )}
    </View>
  );
}

export function EmptyState({ filtered, onAction, onClear }) {
  return filtered ? (
    <Message
      icon="search"
      title="No matching reports"
      text="Nothing fits these filters. Clear them to see every report."
      actionLabel="Clear filters"
      onAction={onClear}
    />
  ) : (
    <Message
      icon="albums"
      title="No reports yet"
      text="Be the first to post a lost or found item."
      actionLabel="Report an item"
      onAction={onAction}
    />
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Message
      icon="cloud-offline"
      title="Can't reach the server"
      text={message}
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 44 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: { ...display, fontSize: 28, color: colors.text, marginBottom: 6 },
  text: { fontSize: 15, lineHeight: 22, color: colors.textSoft, textAlign: 'center' },
  button: {
    marginTop: 22,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: radius.md,
  },
  buttonText: { color: colors.text, fontWeight: '700', fontSize: 15 },
});
