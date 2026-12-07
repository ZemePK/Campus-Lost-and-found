// ItemCard.js
// One lost/found post. Fades in, shows who/where/when, and has Call, WhatsApp and "resolve" buttons.

import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Alert, Animated, Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';
import { emojiFor, telUrl, timeAgo, whatsappUrl } from '../utils';
import PressableScale from './PressableScale';

export default function ItemCard({ item, index, onClaim, claiming }) {
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 380,
      delay: Math.min(index, 8) * 70, // cards pop in one after another
      useNativeDriver: true,
    }).start();
  }, []);

  const isLost = item.type === 'lost';
  const accent = isLost ? colors.lost : colors.found;
  const accentSoft = isLost ? colors.lostSoft : colors.foundSoft;

  const open = async (url, errorText) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Oops', errorText);
    }
  };

  const chatText = `Hi! I saw your ${item.type} post on Campus Lost & Found: "${item.title}".`;

  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
      }}
    >
      <View style={[styles.card, item.claimed && styles.cardDone]}>
        <View style={[styles.accentBar, { backgroundColor: item.claimed ? colors.done : accent }]} />

        <View style={styles.body}>
          <View style={styles.topRow}>
            <View style={[styles.emojiTile, { backgroundColor: accentSoft }]}>
              <Text style={styles.emoji}>{emojiFor(item.category)}</Text>
            </View>

            <View style={styles.headText}>
              <View style={styles.badgeRow}>
                <View style={[styles.badge, { backgroundColor: accentSoft }]}>
                  <Text style={[styles.badgeText, { color: accent }]}>{isLost ? 'LOST' : 'FOUND'}</Text>
                </View>
                {item.claimed && (
                  <View style={[styles.badge, { backgroundColor: colors.doneSoft }]}>
                    <Text style={[styles.badgeText, { color: colors.done }]}>✓ RESOLVED</Text>
                  </View>
                )}
                <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
            </View>
          </View>

          {!!item.description && (
            <Text style={styles.description} numberOfLines={3}>
              {item.description}
            </Text>
          )}

          <View style={styles.metaRow}>
            <Ionicons name="location-sharp" size={14} color={colors.muted} />
            <Text style={styles.meta} numberOfLines={1}>
              {item.location}
            </Text>
            <Text style={styles.meta}>·</Text>
            <Text style={styles.meta}>{item.category}</Text>
          </View>

          {!item.claimed && (
            <View style={styles.actions}>
              <PressableScale
                haptic
                style={styles.iconButton}
                accessibilityLabel="Call"
                onPress={() => open(telUrl(item.contact), 'Could not start the call.')}
              >
                <Ionicons name="call" size={18} color={colors.text} />
              </PressableScale>

              <PressableScale
                haptic
                style={styles.iconButton}
                accessibilityLabel="Chat on WhatsApp"
                onPress={() => open(whatsappUrl(item.contact, chatText), 'Could not open WhatsApp.')}
              >
                <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
              </PressableScale>

              <PressableScale
                containerStyle={styles.resolveContainer}
                style={[styles.resolveButton, { backgroundColor: accentSoft, borderColor: accent }]}
                disabled={claiming}
                accessibilityLabel="Mark as resolved"
                onPress={() => onClaim(item)}
              >
                {claiming ? (
                  <ActivityIndicator color={accent} />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={18} color={accent} />
                    <Text style={[styles.resolveText, { color: accent }]}>
                      {isLost ? 'Got it back' : 'Returned to owner'}
                    </Text>
                  </>
                )}
              </PressableScale>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow,
    shadowOpacity: 0.2,
    elevation: 3,
  },
  cardDone: { opacity: 0.6 },
  accentBar: { width: 5 },
  body: { flex: 1, padding: 16 },

  topRow: { flexDirection: 'row', gap: 14 },
  emojiTile: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 26 },
  headText: { flex: 1, justifyContent: 'center' },

  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill },
  badgeText: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8 },
  time: { color: colors.muted, fontSize: 12, marginLeft: 'auto' },
  title: { color: colors.text, fontSize: 17, fontWeight: '800', lineHeight: 22 },

  description: { color: colors.textSoft, fontSize: 14, lineHeight: 20, marginTop: 12 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
  meta: { color: colors.muted, fontSize: 13, flexShrink: 1 },

  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resolveContainer: { flex: 1 },
  resolveButton: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resolveText: { fontSize: 14, fontWeight: '800' },
});
