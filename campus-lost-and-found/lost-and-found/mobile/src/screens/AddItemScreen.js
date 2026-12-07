// AddItemScreen.js
// The "Report an item" form. Shown as a slide-up sheet from the Feed screen.

import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { createItem } from '../api';
import PressableScale from '../components/PressableScale';
import { colors, radius, shadow } from '../theme';
import { CATEGORIES, LOCATION_SUGGESTIONS } from '../utils';

const TYPE_OPTIONS = [
  { key: 'lost', emoji: '😟', label: 'I lost something', sub: 'Ask campus to help', accent: colors.lost, soft: colors.lostSoft },
  { key: 'found', emoji: '🙌', label: 'I found something', sub: 'Help it get home', accent: colors.found, soft: colors.foundSoft },
];

// Defined outside the screen so typing never loses focus.
function Field({ label, error, hint, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        selectionColor={colors.brand}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          inputProps.multiline && styles.inputMultiline,
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
        {...inputProps}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
      {!!hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

export default function AddItemScreen({ onClose, onCreated }) {
  const [type, setType] = useState('lost');
  const [category, setCategory] = useState('Other');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const isLost = type === 'lost';
  const gradient = isLost ? colors.lostGradient : colors.foundGradient;

  // Wraps a state setter so the red error disappears as soon as the user starts fixing it.
  const bind = (key, setter) => (value) => {
    setter(value);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function validate() {
    const e = {};
    if (title.trim().length < 3) e.title = 'Give it a short title (at least 3 characters).';
    if (location.trim().length < 2) e.location = 'Where was it lost or found?';
    if (!/^[0-9+\-()\s]{7,20}$/.test(contact.trim())) e.contact = 'Enter a valid phone number so people can reach you.';
    return e;
  }

  async function submit() {
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    setSubmitting(true);
    try {
      const item = await createItem({
        type,
        category,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        contact: contact.trim(),
      });
      onCreated(item);
    } catch (err) {
      setServerError(err.message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Report an item</Text>
          <Text style={styles.headerSub}>Takes less than a minute</Text>
        </View>
        <PressableScale haptic onPress={onClose} style={styles.closeButton} accessibilityLabel="Close">
          <Ionicons name="close" size={22} color={colors.text} />
        </PressableScale>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Lost or found */}
        <View style={styles.typeRow}>
          {TYPE_OPTIONS.map((opt) => {
            const selected = type === opt.key;
            return (
              <PressableScale
                key={opt.key}
                haptic
                containerStyle={styles.typeContainer}
                style={[
                  styles.typeCard,
                  selected && { backgroundColor: opt.soft, borderColor: opt.accent },
                ]}
                onPress={() => setType(opt.key)}
              >
                <Text style={styles.typeEmoji}>{opt.emoji}</Text>
                <Text style={[styles.typeLabel, selected && { color: opt.accent }]}>{opt.label}</Text>
                <Text style={styles.typeSub}>{opt.sub}</Text>
              </PressableScale>
            );
          })}
        </View>

        {/* Category */}
        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {CATEGORIES.map((c) => {
            const selected = category === c.name;
            return (
              <PressableScale
                key={c.name}
                haptic
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setCategory(c.name)}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {c.emoji} {c.name}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>

        <Field
          label="What is it?"
          placeholder={isLost ? 'e.g. Black Samsung phone' : 'e.g. Blue umbrella'}
          value={title}
          onChangeText={bind('title', setTitle)}
          maxLength={60}
          error={errors.title}
        />

        <Field
          label="Details (optional)"
          placeholder="Colour, brand, anything that helps prove it's yours"
          value={description}
          onChangeText={setDescription}
          maxLength={300}
          multiline
          hint={`${description.length}/300`}
        />

        <Field
          label={isLost ? 'Where did you lose it?' : 'Where did you find it?'}
          placeholder="e.g. Library, 2nd floor"
          value={location}
          onChangeText={bind('location', setLocation)}
          maxLength={80}
          error={errors.location}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipRow, { marginTop: -6, marginBottom: 18 }]}
          keyboardShouldPersistTaps="handled"
        >
          {LOCATION_SUGGESTIONS.map((place) => (
            <PressableScale
              key={place}
              haptic
              style={styles.suggestion}
              onPress={() => bind('location', setLocation)(place)}
            >
              <Text style={styles.suggestionText}>{place}</Text>
            </PressableScale>
          ))}
        </ScrollView>

        <Field
          label="Your phone number"
          placeholder="e.g. 0803 123 4567"
          value={contact}
          onChangeText={bind('contact', setContact)}
          keyboardType="phone-pad"
          maxLength={20}
          error={errors.contact}
          hint="Shown on your post so people can call or WhatsApp you."
        />

        {!!serverError && (
          <View style={styles.serverError}>
            <Text style={styles.serverErrorText}>{serverError}</Text>
          </View>
        )}

        <PressableScale containerStyle={styles.submitContainer} onPress={submit} disabled={submitting}>
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submit}>
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>{isLost ? 'Post lost item' : 'Post found item'}</Text>
            )}
          </LinearGradient>
        </PressableScale>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const topPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 10 : 22;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: topPadding,
    paddingHorizontal: 22,
    paddingBottom: 14,
  },
  headerTitle: { color: colors.text, fontSize: 26, fontWeight: '900', letterSpacing: -0.4 },
  headerSub: { color: colors.muted, fontSize: 13.5, marginTop: 2 },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingHorizontal: 22, paddingBottom: 48, paddingTop: 6 },

  typeRow: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  typeContainer: { flex: 1 },
  typeCard: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  typeEmoji: { fontSize: 26, marginBottom: 8 },
  typeLabel: { color: colors.text, fontSize: 15, fontWeight: '800' },
  typeSub: { color: colors.muted, fontSize: 12.5, marginTop: 2 },

  label: { color: colors.textSoft, fontSize: 13, fontWeight: '700', marginBottom: 8, letterSpacing: 0.2 },
  chipRow: { gap: 8, paddingBottom: 18, paddingRight: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { color: colors.textSoft, fontSize: 13.5, fontWeight: '600' },
  chipTextSelected: { color: '#fff' },

  field: { marginBottom: 18 },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  inputMultiline: { minHeight: 96, textAlignVertical: 'top', paddingTop: 14 },
  inputFocused: { borderColor: colors.brand },
  inputError: { borderColor: colors.lost },
  errorText: { color: colors.lost, fontSize: 12.5, marginTop: 6 },
  hint: { color: colors.muted, fontSize: 12.5, marginTop: 6 },

  suggestion: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  suggestionText: { color: colors.textSoft, fontSize: 12.5, fontWeight: '600' },

  serverError: {
    backgroundColor: colors.lostSoft,
    borderColor: colors.lost,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 16,
  },
  serverErrorText: { color: colors.lost, fontSize: 13.5, lineHeight: 19 },

  submitContainer: { marginTop: 6 },
  submit: {
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 0.2 },
});
