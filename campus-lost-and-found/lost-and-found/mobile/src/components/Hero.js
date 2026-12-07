// Hero.js
// The colourful header at the top of the feed, with the live stats.

import React from 'react';
import { Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius } from '../theme';

function Stat({ emoji, value, label }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function Hero({ lost, found, resolved }) {
  return (
    <LinearGradient
      colors={colors.heroGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={[styles.blob, styles.blobA]} />
      <View style={[styles.blob, styles.blobB]} />

      <Text style={styles.kicker}>BABCOCK CAMPUS</Text>
      <Text style={styles.title}>Lost & Found</Text>
      <Text style={styles.subtitle}>Find what you lost. Return what you found.</Text>

      <View style={styles.stats}>
        <Stat emoji="😟" value={lost} label="Lost" />
        <Stat emoji="🙌" value={found} label="Found" />
        <Stat emoji="✅" value={resolved} label="Resolved" />
      </View>
    </LinearGradient>
  );
}

const topPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 20 : 68;

const styles = StyleSheet.create({
  hero: {
    paddingTop: topPadding,
    paddingHorizontal: 22,
    paddingBottom: 56,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
  },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.10)' },
  blobA: { width: 220, height: 220, top: -70, right: -60 },
  blobB: { width: 140, height: 140, bottom: -40, left: -30 },

  kicker: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  title: { color: '#fff', fontSize: 36, fontWeight: '900', marginTop: 6, letterSpacing: -0.5 },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 15, marginTop: 6, lineHeight: 21 },

  stats: { flexDirection: 'row', gap: 10, marginTop: 22 },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  statEmoji: { fontSize: 16 },
  statValue: { color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 2 },
  statLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11.5, fontWeight: '600', marginTop: 1 },
});
