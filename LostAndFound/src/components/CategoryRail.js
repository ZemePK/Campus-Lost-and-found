// Horizontal list of category chips, each with its own icon tile.

import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { colors, radius } from '../theme';
import { ALL_ART } from '../utils';
import ItemArt from './ItemArt';
import PressableScale from './PressableScale';

export default function CategoryRail({ categories, value, onChange }) {
  const chips = [{ name: 'All', art: ALL_ART }, ...categories.map((name) => ({ name }))];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled"
    >
      {chips.map((chip) => {
        const selected = value === chip.name;
        return (
          <PressableScale
            key={chip.name}
            haptic
            scaleTo={0.94}
            accessibilityState={{ selected }}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onChange(chip.name)}
          >
            <ItemArt category={chip.name} art={chip.art} size={28} rounded={9} />
            <Text style={[styles.label, selected && styles.labelSelected]}>{chip.name}</Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10, paddingHorizontal: 20, paddingVertical: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipSelected: { borderColor: colors.brand, backgroundColor: colors.surfaceAlt },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSoft },
  labelSelected: { color: colors.text },
});
