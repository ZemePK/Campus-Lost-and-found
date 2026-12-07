// Gradient header with a short intro and tappable stats that filter the list.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors, display, gradients, radius } from '../theme';

function CountUp({ value, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setShown(Math.round(v)));
    Animated.timing(anim, { toValue: value, duration: 700, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [value]);

  return <Text style={style}>{shown}</Text>;
}

function Stat({ icon, label, value, active, onPress }) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`Show ${label.toLowerCase()} reports`}
      style={[styles.stat, active && styles.statActive]}
    >
      <Ionicons name={icon} size={18} color="#fff" />
      <CountUp value={value} style={styles.statValue} />
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

export default function Header({ counts, filter, onSelect }) {
  return (
    <LinearGradient
      colors={gradients.hero}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <Ionicons name="compass" size={190} color="rgba(255,255,255,0.10)" style={styles.watermark} />
      <View style={[styles.disc, styles.discA]} />
      <View style={[styles.disc, styles.discB]} />

      <Text style={styles.title}>Lost & Found</Text>
      <Text style={styles.subtitle}>
        Post what you lost or found on campus, and reach the person who can reunite it.
      </Text>

      <View style={styles.stats}>
        <Stat icon="search" label="Lost" value={counts.lost} active={filter === 'lost'} onPress={() => onSelect('lost')} />
        <Stat icon="hand-left" label="Found" value={counts.found} active={filter === 'found'} onPress={() => onSelect('found')} />
        <Stat icon="checkmark-done" label="Resolved" value={counts.resolved} active={filter === 'resolved'} onPress={() => onSelect('resolved')} />
      </View>
    </LinearGradient>
  );
}

const topPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 22 : 70;

const styles = StyleSheet.create({
  hero: {
    paddingTop: topPadding,
    paddingHorizontal: 20,
    paddingBottom: 26,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
  },
  watermark: { position: 'absolute', right: -34, top: 30 },
  disc: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.07)' },
  discA: { width: 260, height: 260, top: -120, left: -90 },
  discB: { width: 160, height: 160, bottom: -70, right: 70 },

  title: { ...display, fontSize: 48, lineHeight: 52, color: '#fff' },
  subtitle: { fontSize: 15, lineHeight: 22, color: 'rgba(255,255,255,0.85)', marginTop: 6, maxWidth: 300 },

  stats: { flexDirection: 'row', gap: 10, marginTop: 22 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  statActive: { backgroundColor: 'rgba(255,255,255,0.26)', borderColor: '#fff' },
  statValue: { ...display, fontSize: 28, lineHeight: 32, color: '#fff' },
  statLabel: { fontSize: 12.5, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
});
