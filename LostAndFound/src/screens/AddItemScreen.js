// "Report an item" form, shown as a sheet over the feed. A live preview updates as you type.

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
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { createItem } from '../api';
import ItemArt from '../components/ItemArt';
import LocationPicker from '../components/LocationPicker';
import PressableScale from '../components/PressableScale';
import { composeLocation, emptyLocation } from '../locations';
import { colors, display, gradients, radius } from '../theme';
import { CATEGORIES } from '../utils';

const TYPE_OPTIONS = [
  { key: 'lost', icon: 'search', label: 'I lost something', fill: gradients.lost, on: colors.lostText },
  { key: 'found', icon: 'hand-left', label: 'I found something', fill: gradients.found, on: '#FFFFFF' },
];

// Defined outside the screen component so typing never loses focus.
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

function Preview({ type, category, title, location, name }) {
  const isLost = type === 'lost';
  return (
    <View style={styles.preview}>
      <Text style={styles.previewHeading}>Preview</Text>
      <View style={styles.previewCard}>
        <ItemArt category={category} size={64} />
        <View style={styles.previewText}>
          <LinearGradient
            colors={isLost ? gradients.lost : gradients.found}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.previewPill}
          >
            <Text style={[styles.previewPillText, { color: isLost ? colors.lostText : '#fff' }]}>
              {isLost ? 'Lost' : 'Found'}
            </Text>
          </LinearGradient>
          <Text style={[styles.previewTitle, !title.trim() && styles.previewEmpty]} numberOfLines={1}>
            {title.trim() || 'Item name'}
          </Text>
          <Text style={styles.previewMeta} numberOfLines={1}>
            {location.trim() || 'Location'} · {name.trim() || 'Your name'}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function AddItemScreen({ onClose, onCreated, initialName = '' }) {
  const { width } = useWindowDimensions();
  const tileWidth = Math.floor((width - 40 - 30) / 4);

  const [type, setType] = useState('lost');
  const [category, setCategory] = useState('Phone');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loc, setLoc] = useState(emptyLocation);
  const location = composeLocation(loc); // the single text shown on the report, e.g. "SAT, Room 204"
  const [name, setName] = useState(initialName);
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const isLost = type === 'lost';

  // Wraps a setter so a field's error clears as soon as the person edits it.
  const bind = (key, setter) => (value) => {
    setter(value);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function validate() {
    const e = {};
    if (title.trim().length < 3) e.title = 'Enter a title of at least 3 characters.';
    if (location.trim().length < 2) e.location = 'Choose where it was lost or found.';
    if (name.trim().length < 2) e.name = 'Enter your name so people know who to ask for.';
    if (!/^[0-9+\-()\s]{7,20}$/.test(contact.trim())) e.contact = 'Enter a valid phone number.';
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
        postedBy: name.trim(),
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
        <Text style={styles.headerTitle}>Report an item</Text>
        <PressableScale haptic onPress={onClose} style={styles.closeButton} accessibilityLabel="Close">
          <Ionicons name="close" size={22} color={colors.text} />
        </PressableScale>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Preview type={type} category={category} title={title} location={location} name={name} />

        <View style={styles.typeRow}>
          {TYPE_OPTIONS.map((opt) => {
            const selected = type === opt.key;
            const color = selected ? opt.on : colors.textSoft;
            return (
              <PressableScale
                key={opt.key}
                haptic
                containerStyle={styles.typeContainer}
                style={styles.typeOption}
                accessibilityState={{ selected }}
                onPress={() => setType(opt.key)}
              >
                {selected && (
                  <LinearGradient
                    colors={opt.fill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <Ionicons name={opt.icon} size={19} color={color} />
                <Text style={[styles.typeLabel, { color }]}>{opt.label}</Text>
              </PressableScale>
            );
          })}
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => {
            const selected = category === c;
            return (
              <PressableScale
                key={c}
                haptic
                scaleTo={0.93}
                containerStyle={{ width: tileWidth }}
                style={[styles.tile, selected && styles.tileSelected]}
                accessibilityState={{ selected }}
                onPress={() => setCategory(c)}
              >
                <ItemArt category={c} size={44} rounded={14} />
                <Text style={[styles.tileLabel, selected && styles.tileLabelSelected]} numberOfLines={1}>
                  {c}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        <Field
          label="What is it?"
          placeholder={isLost ? 'Black Samsung phone' : 'Blue umbrella'}
          value={title}
          onChangeText={bind('title', setTitle)}
          maxLength={60}
          error={errors.title}
        />

        <Field
          label="Details (optional)"
          placeholder="Colour, brand, or anything that identifies it"
          value={description}
          onChangeText={setDescription}
          maxLength={300}
          multiline
          hint={`${description.length} of 300 characters`}
        />

        <LocationPicker
          label={isLost ? 'Where did you lose it?' : 'Where did you find it?'}
          value={loc}
          onChange={(next) => {
            setLoc(next);
            if (errors.location) setErrors((e) => ({ ...e, location: undefined }));
          }}
          error={errors.location}
        />

        <Field
          label="Your name"
          placeholder="Joseph"
          value={name}
          onChangeText={bind('name', setName)}
          maxLength={40}
          autoCapitalize="words"
          error={errors.name}
        />

        <Field
          label="Your phone number"
          placeholder="0803 123 4567"
          value={contact}
          onChangeText={bind('contact', setContact)}
          keyboardType="phone-pad"
          maxLength={20}
          error={errors.contact}
          hint="Shown on the report so people can call or message you."
        />

        {!!serverError && (
          <View style={styles.serverError}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={styles.serverErrorText}>{serverError}</Text>
          </View>
        )}

        <PressableScale onPress={submit} disabled={submitting} style={styles.submit}>
          <LinearGradient
            colors={isLost ? gradients.lost : gradients.found}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {submitting ? (
            <ActivityIndicator color={isLost ? colors.lostText : '#fff'} />
          ) : (
            <Text style={[styles.submitText, { color: isLost ? colors.lostText : '#fff' }]}>Post report</Text>
          )}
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
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerTitle: { ...display, fontSize: 34, color: colors.text },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingHorizontal: 20, paddingBottom: 56 },

  preview: { marginBottom: 20 },
  previewHeading: { fontSize: 13.5, fontWeight: '600', color: colors.textSoft, marginBottom: 8 },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  previewText: { flex: 1, alignItems: 'flex-start' },
  previewPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  previewPillText: { fontSize: 12, fontWeight: '800' },
  previewTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 6 },
  previewEmpty: { color: colors.muted },
  previewMeta: { fontSize: 13.5, color: colors.muted, marginTop: 2 },

  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  typeContainer: { flex: 1 },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  typeLabel: { fontSize: 14.5, fontWeight: '700' },

  label: { fontSize: 13.5, fontWeight: '600', color: colors.textSoft, marginBottom: 8 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  tile: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  tileSelected: { borderColor: colors.brand, backgroundColor: colors.surfaceAlt },
  tileLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  tileLabelSelected: { color: colors.text },

  field: { marginBottom: 20 },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  inputMultiline: { minHeight: 96, textAlignVertical: 'top' },
  inputFocused: { borderColor: colors.brand },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger, fontSize: 13, marginTop: 6 },
  hint: { color: colors.muted, fontSize: 13, marginTop: 6 },

  serverError: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 14,
    marginBottom: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  serverErrorText: { flex: 1, color: colors.danger, fontSize: 14, lineHeight: 20 },

  submit: {
    height: 56,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { fontSize: 16.5, fontWeight: '800' },
});
