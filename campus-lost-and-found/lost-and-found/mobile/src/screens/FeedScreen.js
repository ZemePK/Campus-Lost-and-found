// FeedScreen.js
// The main screen: stats, search, filters, the list of posts, and the "Report item" button.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { claimItem, getItems } from '../api';
import Hero from '../components/Hero';
import ItemCard from '../components/ItemCard';
import PressableScale from '../components/PressableScale';
import Skeleton from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/States';
import Toast from '../components/Toast';
import { colors, radius, shadow } from '../theme';
import AddItemScreen from './AddItemScreen';

export default function FeedScreen() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'lost' | 'found'
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [claimingId, setClaimingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, kind = 'success') => setToast({ message, kind });

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      setItems(await getItems());
      setStatus('ready');
    } catch (err) {
      setErrorMessage(err.message);
      // Keep showing old posts if we already have some; otherwise show the error screen.
      setStatus((prev) => (prev === 'ready' ? 'ready' : 'error'));
      if (isRefresh) setToast({ message: err.message, kind: 'error' });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const retry = () => {
    setStatus('loading');
    load();
  };

  // Numbers for the stats and filter chips (resolved posts are not counted as "active")
  const counts = useMemo(() => {
    const active = items.filter((i) => !i.claimed);
    return {
      lost: active.filter((i) => i.type === 'lost').length,
      found: active.filter((i) => i.type === 'found').length,
      resolved: items.filter((i) => i.claimed).length,
      all: active.length,
    };
  }, [items]);

  // Apply filter + search, and push resolved posts to the bottom.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => filter === 'all' || i.type === filter)
      .filter(
        (i) =>
          !q || [i.title, i.description, i.location, i.category].some((f) => (f || '').toLowerCase().includes(q))
      )
      .sort((a, b) => Number(a.claimed) - Number(b.claimed));
  }, [items, filter, query]);

  function handleClaim(item) {
    const isLost = item.type === 'lost';
    Alert.alert(
      isLost ? 'Got it back?' : 'Returned to its owner?',
      'This will mark the post as resolved.',
      [
        { text: 'Not yet', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            setClaimingId(item.id);
            try {
              const updated = await claimItem(item.id);
              setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              showToast('Marked as resolved 🎉');
            } catch (err) {
              showToast(err.message, 'error');
            } finally {
              setClaimingId(null);
            }
          },
        },
      ]
    );
  }

  function handleCreated(item) {
    setItems((prev) => [item, ...prev]);
    setFilter('all');
    setQuery('');
    setShowAdd(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast('Posted! Thanks for helping out 🙌');
  }

  const filters = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'lost', label: 'Lost', count: counts.lost },
    { key: 'found', label: 'Found', count: counts.found },
  ];

  const header = (
    <View>
      <Hero lost={counts.lost} found={counts.found} resolved={counts.resolved} />

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search keys, phone, library..."
          placeholderTextColor={colors.muted}
          selectionColor={colors.brand}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {!!query && (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>

      <View style={styles.chips}>
        {filters.map((f) => {
          const selected = filter === f.key;
          return (
            <PressableScale
              key={f.key}
              haptic
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {f.label} · {f.count}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );

  const emptyComponent =
    status === 'loading' ? (
      <Skeleton />
    ) : status === 'error' ? (
      <ErrorState message={errorMessage} onRetry={retry} />
    ) : (
      <EmptyState filtered={items.length > 0} />
    );

  return (
    <View style={styles.root}>
      <FlatList
        data={status === 'ready' ? visible : []}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ItemCard item={item} index={index} onClaim={handleClaim} claiming={claimingId === item.id} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyComponent}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor="#fff"
            colors={[colors.brand]}
            progressBackgroundColor={colors.surface}
          />
        }
      />

      <PressableScale haptic containerStyle={styles.fabContainer} onPress={() => setShowAdd(true)}>
        <LinearGradient
          colors={colors.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}
        >
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.fabText}>Report item</Text>
        </LinearGradient>
      </PressableScale>

      <Modal
        visible={showAdd}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAdd(false)}
      >
        <AddItemScreen onClose={() => setShowAdd(false)} onCreated={handleCreated} />
      </Modal>

      <Toast toast={toast} onHide={() => setToast(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingBottom: 130 },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    marginTop: -26,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15.5, paddingVertical: 0 },

  chips: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 18, marginBottom: 18 },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { color: colors.textSoft, fontSize: 14, fontWeight: '700' },
  chipTextSelected: { color: '#fff' },

  fabContainer: {
    position: 'absolute',
    right: 20,
    bottom: Platform.OS === 'ios' ? 34 : 24,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 56,
    paddingLeft: 16,
    paddingRight: 22,
    borderRadius: radius.pill,
    ...shadow,
    shadowColor: colors.brand,
    shadowOpacity: 0.55,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
