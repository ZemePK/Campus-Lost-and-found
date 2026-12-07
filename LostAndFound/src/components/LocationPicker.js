// Pick where an item was lost or found: choose a group, then a place, then an optional room number.

import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import {
  composeLocation,
  detailHint,
  detailPlaceholder,
  LOCATION_GROUPS,
  OTHER,
} from '../locations';
import PressableScale from './PressableScale';

export default function LocationPicker({ label, value, onChange, error }) {
  const [detailFocused, setDetailFocused] = useState(false);
  const [customFocused, setCustomFocused] = useState(false);

  const group = LOCATION_GROUPS.find((g) => g.key === value.group) ?? LOCATION_GROUPS[0];
  const result = composeLocation(value);
  const hint = detailHint(value.place);

  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.groupRow}>
        {LOCATION_GROUPS.map((g) => {
          const selected = g.key === group.key;
          return (
            <PressableScale
              key={g.key}
              haptic
              scaleTo={0.96}
              containerStyle={styles.groupContainer}
              style={[styles.group, selected && styles.groupSelected]}
              accessibilityState={{ selected }}
              // Keep the chosen place only if it belongs to the new group.
              onPress={() => set({ group: g.key, place: g.places.includes(value.place) ? value.place : '', detail: '' })}
            >
              <Ionicons name={g.icon} size={17} color={selected ? colors.text : colors.muted} />
              <Text style={[styles.groupText, selected && styles.groupTextSelected]} numberOfLines={1}>
                {g.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <View style={styles.places}>
        {[...group.places, OTHER].map((place) => {
          const selected = value.place === place;
          return (
            <PressableScale
              key={place}
              haptic
              scaleTo={0.95}
              style={[styles.place, selected && styles.placeSelected]}
              accessibilityState={{ selected }}
              onPress={() => set({ place: selected ? '' : place, detail: '' })}
            >
              <Text style={[styles.placeText, selected && styles.placeTextSelected]}>{place}</Text>
            </PressableScale>
          );
        })}
      </View>

      {value.place === OTHER && (
        <TextInput
          value={value.custom}
          onChangeText={(custom) => set({ custom })}
          onFocus={() => setCustomFocused(true)}
          onBlur={() => setCustomFocused(false)}
          placeholder="Name of the place"
          placeholderTextColor={colors.muted}
          selectionColor={colors.brand}
          maxLength={40}
          style={[styles.input, customFocused && styles.inputFocused]}
        />
      )}

      {!!value.place && (
        <View style={styles.detail}>
          <Text style={styles.detailLabel}>{group.detailLabel}</Text>
          <TextInput
            value={value.detail}
            onChangeText={(detail) => set({ detail })}
            onFocus={() => setDetailFocused(true)}
            onBlur={() => setDetailFocused(false)}
            placeholder={detailPlaceholder(group.key, value.place)}
            placeholderTextColor={colors.muted}
            selectionColor={colors.brand}
            maxLength={30}
            autoCapitalize={value.place === 'Lecture rooms' ? 'characters' : 'sentences'}
            style={[styles.input, detailFocused && styles.inputFocused]}
          />
          {!!hint && <Text style={styles.hint}>{hint}</Text>}
        </View>
      )}

      {!!result && (
        <View style={styles.result}>
          <Ionicons name="location" size={16} color={colors.brand} />
          <Text style={styles.resultText} numberOfLines={2}>
            {result}
          </Text>
        </View>
      )}

      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 20 },
  label: { fontSize: 13.5, fontWeight: '600', color: colors.textSoft, marginBottom: 8 },

  groupRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  groupContainer: { flex: 1 },
  group: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  groupSelected: { borderColor: colors.brand, backgroundColor: colors.surfaceAlt },
  groupText: { fontSize: 11.5, fontWeight: '600', color: colors.muted, textAlign: 'center' },
  groupTextSelected: { color: colors.text },

  places: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  place: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  placeSelected: { backgroundColor: colors.brand, borderColor: colors.brand },
  placeText: { fontSize: 13.5, fontWeight: '500', color: colors.textSoft },
  placeTextSelected: { color: '#fff', fontWeight: '700' },

  detail: { marginTop: 14 },
  detailLabel: { fontSize: 13, fontWeight: '600', color: colors.textSoft, marginBottom: 8 },
  input: {
    marginTop: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  inputFocused: { borderColor: colors.brand },
  hint: { color: colors.muted, fontSize: 13, marginTop: 6 },

  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  resultText: { flex: 1, fontSize: 14.5, fontWeight: '600', color: colors.text },
  errorText: { color: colors.danger, fontSize: 13, marginTop: 8 },
});
