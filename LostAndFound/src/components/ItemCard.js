// One report in the feed. Tap the card for details, or use the quick call and WhatsApp buttons.

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { callPoster, chatOnWhatsApp } from '../contact';
import { colors, gradients, radius, shadow } from '../theme';
import { timeAgo } from '../utils';
import ItemArt from './ItemArt';
import PressableScale from './PressableScale';

export default function ItemCard({ item, index, onPress }) {
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 360,
      delay: index < 6 ? index * 60 : 0,
      useNativeDriver: true,
    }).start();
  }, []);

  const isLost = item.type === 'lost';
  const done = item.claimed;

  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
      }}
    >
      <PressableScale
        scaleTo={0.98}
        containerStyle={styles.container}
        style={[styles.card, done && styles.cardDone]}
        accessibilityLabel={`${isLost ? 'Lost' : 'Found'}: ${item.title}. Open details.`}
        onPress={() => onPress(item)}
      >
        <ItemArt category={item.category} size={76} dim={done} />

        <View style={styles.content}>
          <View style={styles.topRow}>
            {done ? (
              <View style={[styles.pill, styles.pillDone]}>
                <Ionicons name="checkmark" size={12} color={colors.textSoft} />
                <Text style={[styles.pillText, { color: colors.textSoft }]}>Resolved</Text>
              </View>
            ) : (
              <LinearGradient
                colors={isLost ? gradients.lost : gradients.found}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.pill}
              >
                <Text style={[styles.pillText, { color: isLost ? colors.lostText : '#fff' }]}>
                  {isLost ? 'Lost' : 'Found'}
                </Text>
              </LinearGradient>
            )}
            <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons name="location" size={14} color={colors.muted} />
            <Text style={styles.meta} numberOfLines={1}>
              {item.location}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <Text style={styles.poster} numberOfLines={1}>
              {item.postedBy}
            </Text>

            {!done && (
              <View style={styles.quick}>
                <PressableScale
                  haptic
                  hitSlop={8}
                  style={styles.quickButton}
                  accessibilityLabel={`Call ${item.postedBy}`}
                  onPress={() => callPoster(item)}
                >
                  <Ionicons name="call" size={16} color={colors.text} />
                </PressableScale>
                <PressableScale
                  haptic
                  hitSlop={8}
                  style={styles.quickButton}
                  accessibilityLabel={`Message ${item.postedBy} on WhatsApp`}
                  onPress={() => chatOnWhatsApp(item)}
                >
                  <Ionicons name="logo-whatsapp" size={17} color="#4ADE80" />
                </PressableScale>
              </View>
            )}
          </View>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { marginHorizontal: 20, marginBottom: 12 },
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadow,
    shadowOpacity: 0.25,
    elevation: 3,
  },
  cardDone: { opacity: 0.8 },
  content: { flex: 1, justifyContent: 'center' },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  pillDone: { backgroundColor: colors.surfaceAlt },
  pillText: { fontSize: 12, fontWeight: '800' },
  time: { fontSize: 12.5, color: colors.muted },

  title: { fontSize: 16.5, fontWeight: '700', lineHeight: 21, color: colors.text, marginTop: 6 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  meta: { flex: 1, fontSize: 13.5, color: colors.textSoft },

  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  poster: { flex: 1, fontSize: 13, color: colors.muted },
  quick: { flexDirection: 'row', gap: 8 },
  quickButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
