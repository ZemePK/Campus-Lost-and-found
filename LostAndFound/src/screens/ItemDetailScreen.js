// Full details for one report: picture, status timeline, facts, safety advice and contact actions.

import React from 'react';
import { ActivityIndicator, Platform, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { callPoster, chatOnWhatsApp, shareReport } from '../contact';
import ItemArt from '../components/ItemArt';
import PressableScale from '../components/PressableScale';
import { colors, display, gradients, radius } from '../theme';
import { formatDateTime, timeAgo } from '../utils';

function Row({ icon, label, value }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.textSoft} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function TimelineStep({ icon, title, detail, done, last }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepRail}>
        <View style={[styles.dot, done && styles.dotDone]}>
          <Ionicons name={icon} size={15} color={done ? '#fff' : colors.muted} />
        </View>
        {!last && <View style={[styles.connector, done && styles.connectorDone]} />}
      </View>
      <View style={styles.stepText}>
        <Text style={[styles.stepTitle, !done && { color: colors.textSoft }]}>{title}</Text>
        <Text style={styles.stepDetail}>{detail}</Text>
      </View>
    </View>
  );
}

export default function ItemDetailScreen({ item, onClose, onResolve, resolving }) {
  const isLost = item.type === 'lost';
  const done = item.claimed;

  const heroColors = done ? gradients.done : isLost ? gradients.lost : gradients.found;
  const onHero = done ? colors.text : isLost ? colors.lostText : '#FFFFFF';

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <LinearGradient colors={heroColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroBar}>
            <PressableScale
              haptic
              onPress={onClose}
              style={styles.roundButton}
              accessibilityLabel="Close details"
            >
              <Ionicons name="chevron-down" size={22} color={onHero} />
            </PressableScale>
            <PressableScale
              haptic
              onPress={() => shareReport(item)}
              style={styles.roundButton}
              accessibilityLabel="Share this report"
            >
              <Ionicons name="share-outline" size={21} color={onHero} />
            </PressableScale>
          </View>

          <View style={styles.artRing}>
            <ItemArt category={item.category} size={108} rounded={32} />
          </View>

          <Text style={[styles.heroType, { color: onHero }]}>
            {done ? 'Resolved' : isLost ? 'Lost item' : 'Found item'} · {item.category}
          </Text>
          <Text style={[styles.heroTitle, { color: onHero }]}>{item.title}</Text>
        </LinearGradient>

        <View style={styles.body}>
          {!!item.description && (
            <View style={styles.card}>
              <Text style={styles.cardHeading}>Description</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardHeading}>Details</Text>
            <Row icon="location" label={isLost ? 'Last seen' : 'Found at'} value={item.location} />
            <Row icon="person" label="Posted by" value={item.postedBy} />
            <Row icon="call" label="Contact number" value={item.contact} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeading}>Status</Text>
            <TimelineStep
              icon="create"
              title="Report posted"
              detail={`${formatDateTime(item.createdAt)} (${timeAgo(item.createdAt)})`}
              done
              last={false}
            />
            <TimelineStep
              icon={done ? 'checkmark' : 'hourglass-outline'}
              title={done ? 'Resolved' : 'Waiting to be resolved'}
              detail={
                done
                  ? formatDateTime(item.claimedAt ?? item.createdAt)
                  : isLost
                  ? 'Still looking for this item.'
                  : 'Still looking for the owner.'
              }
              done={done}
              last
            />
          </View>

          {!done && (
            <View style={[styles.card, styles.safety]}>
              <Ionicons name="shield-checkmark" size={22} color={colors.success} />
              <Text style={styles.safetyText}>
                Meet in a public place on campus. Ask the other person to describe the item before you hand it over
                or pay for anything.
              </Text>
            </View>
          )}

          {!done && (
            <PressableScale
              haptic
              disabled={resolving}
              onPress={() => onResolve(item)}
              style={styles.resolveButton}
              accessibilityLabel="Mark as resolved"
            >
              {resolving ? (
                <ActivityIndicator color={colors.text} />
              ) : (
                <>
                  <Ionicons name="checkmark-done" size={20} color={colors.text} />
                  <Text style={styles.resolveText}>
                    {isLost ? 'I got it back' : 'It went back to its owner'}
                  </Text>
                </>
              )}
            </PressableScale>
          )}
        </View>
      </ScrollView>

      {!done && (
        <View style={styles.footer}>
          <PressableScale haptic containerStyle={styles.callContainer} onPress={() => callPoster(item)}>
            <LinearGradient
              colors={gradients.brand}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.callButton}
            >
              <Ionicons name="call" size={19} color="#fff" />
              <Text style={styles.callText}>Call {item.postedBy}</Text>
            </LinearGradient>
          </PressableScale>

          <PressableScale
            haptic
            style={styles.whatsappButton}
            accessibilityLabel={`Message ${item.postedBy} on WhatsApp`}
            onPress={() => chatOnWhatsApp(item)}
          >
            <Ionicons name="logo-whatsapp" size={24} color="#4ADE80" />
          </PressableScale>
        </View>
      )}
    </View>
  );
}

const topPadding = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 20;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 24 },

  hero: {
    alignItems: 'center',
    paddingTop: topPadding,
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  heroBar: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginBottom: 6 },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artRing: {
    padding: 8,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.22)',
    marginTop: 4,
  },
  heroType: { fontSize: 14, fontWeight: '700', marginTop: 16, opacity: 0.85 },
  heroTitle: { ...display, fontSize: 34, lineHeight: 38, textAlign: 'center', marginTop: 4 },

  body: { paddingHorizontal: 20, paddingTop: 18, gap: 14 },
  card: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardHeading: { fontSize: 14, fontWeight: '700', color: colors.textSoft, marginBottom: 12 },
  description: { fontSize: 15.5, lineHeight: 23, color: colors.text },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 12.5, color: colors.muted },
  rowValue: { fontSize: 15.5, fontWeight: '600', color: colors.text, marginTop: 1 },

  step: { flexDirection: 'row', gap: 12 },
  stepRail: { alignItems: 'center' },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.brand },
  connector: { width: 2, flex: 1, minHeight: 18, backgroundColor: colors.surfaceAlt, marginVertical: 3 },
  connectorDone: { backgroundColor: colors.brand },
  stepText: { flex: 1, paddingBottom: 14 },
  stepTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  stepDetail: { fontSize: 13.5, color: colors.muted, marginTop: 2 },

  safety: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  safetyText: { flex: 1, fontSize: 14, lineHeight: 21, color: colors.textSoft },

  resolveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  resolveText: { fontSize: 15.5, fontWeight: '700', color: colors.text },

  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  callContainer: { flex: 1 },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: radius.md,
  },
  callText: { color: '#fff', fontSize: 16.5, fontWeight: '800' },
  whatsappButton: {
    width: 54,
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
