// A gradient tile with a large icon for the item's category, so every report has a picture.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { artFor } from '../utils';

export default function ItemArt({ category, art, size = 64, rounded, dim }) {
  const { icon, colors: tint } = art ?? artFor(category);
  const r = rounded ?? Math.round(size * 0.3);

  return (
    <LinearGradient
      colors={tint}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.tile, { width: size, height: size, borderRadius: r, opacity: dim ? 0.45 : 1 }]}
    >
      <View
        style={[
          styles.disc,
          { width: size * 0.9, height: size * 0.9, borderRadius: size, top: -size * 0.32, right: -size * 0.3 },
        ]}
      />
      <View
        style={[
          styles.disc,
          { width: size * 0.55, height: size * 0.55, borderRadius: size, bottom: -size * 0.18, left: -size * 0.16 },
        ]}
      />
      <Ionicons name={icon} size={Math.round(size * 0.5)} color="#FFFFFF" />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  disc: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.16)' },
});
