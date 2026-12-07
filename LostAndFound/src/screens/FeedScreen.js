// Main screen: header, search, filters, category chips, the list of reports, and the details and report sheets.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { claimItem, getItems } from '../api';
import CategoryRail from '../components/CategoryRail';
import Header from '../components/Header';
import HowItWorks from '../components/HowItWorks';
import ItemCard from '../components/ItemCard';
import PressableScale from '../components/PressableScale';
import SegmentedControl from '../components/SegmentedControl';
import Skeleton from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/States';
import Toast from '../components/Toast';
import { colors, gradients, radius, shadow } from '../theme';
import { CATEGORIES } from '../utils';
import AddItemScreen from './AddItemScreen';
import ItemDetailScreen from './ItemDetailScreen';

const animateNextChange = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

export default function FeedScreen() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'lost' | 'found' | 'resolved'
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [claimingId, setClaimingId] = useState(null);
  const [showGuide, setShowGuide] = useState(true);
  const [lastName, setLastName] = useState('');
  const [toast, setToast] = useState(null);

  const selected = items.find((i) => i.id === selectedId) ?? null;
  const showToast = (message, kind = 'success') => setToast({ message, kind });

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      setItems(await getItems());
      setStatus('ready');
    } catch (err) {
      setErrorMessage(err.message);
      // Keep the existing list if there is one; otherwise show the error screen.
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

  const counts = useMemo(() => {
    const open = items.filter((i) => !i.claimed);
    return {
      open: open.length,
      lost: open.filter((i) => i.type === 'lost').length,
      found: open.filter((i) => i.type === 'found').length,
      resolved: items.length - open.length,
    };
  }, [items]);

  // Only offer categories that have at least one report.
  const presentCategories = useMemo(
    () => CATEGORIES.filter((c) => items.some((i) => i.category === c)),
    [items]
  );

  // Filter and search, with resolved reports listed last.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => (filter === 'resolved' ? i.claimed : filter === 'all' || i.type === filter))
      .filter((i) => category === 'All' || i.category === category)
      .filter(
        (i) =>
          !q ||
          [i.title, i.description, i.location, i.category, i.postedBy].some((f) =>
            (f || '').toLowerCase().includes(q)
          )
      )
      .sort((a, b) => Number(a.claimed) - Number(b.claimed));
  }, [items, filter, category, query]);

  const filtersActive = filter !== 'all' || category !== 'All' || query.trim() !== '';

  const clearFilters = () => {
    animateNextChange();
    setFilter('all');
    setCategory('All');
    setQuery('');
  };

  const selectFilter = (key) => {
    animateNextChange();
    // Tapping the active stat in the header goes back to all reports.
    setFilter((prev) => (prev === key ? 'all' : key));
  };

  function handleResolve(item) {
    Alert.alert('Mark as resolved?', 'This closes the report and cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark resolved',
        onPress: async () => {
          setClaimingId(item.id);
          try {
            const updated = await claimItem(item.id);
            animateNextChange();
            setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            showToast('Marked as resolved');
          } catch (err) {
            showToast(err.message, 'error');
          } finally {
            setClaimingId(null);
          }
        },
      },
    ]);
  }

  function handleCreated(item) {
    setShowAdd(false);
    setLastName(item.postedBy);
    setFilter('all');
    setCategory('All');
    setQuery('');
    animateNextChange();
    setItems((prev) => [item, ...prev]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast('Report posted');
  }

  const filters = [
    { key: 'all', label: 'All', count: counts.open },
    { key: 'lost', label: 'Lost', count: counts.lost },
    { key: 'found', label: 'Found', count: counts.found },
    { key: 'resolved', label: 'Resolved', count: counts.resolved },
  ];

  const header = (
    <View>
      <Header counts={counts} filter={filter} onSelect={selectFilter} />

      {showGuide && (
        <HowItWorks
          onDismiss={() => {
            animateNextChange();
            setShowGuide(false);
          }}
        />
      )}

      <View style={styles.search}>
        <Ionicons name="search" size={19} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search items, places or names"
          placeholderTextColor={colors.muted}
          selectionColor={colors.brand}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {!!query && (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={19} color={colors.muted} />
          </Pressable>
        )}
      </View>

      <SegmentedControl options={filters} value={filter} onChange={(key) => { animateNextChange(); setFilter(key); }} />

      <CategoryRail
        categories={presentCategories}
        value={category}
        onChange={(name) => {
          animateNextChange();
          setCategory(name);
        }}
      />

      {status === 'ready' && (
        <View style={styles.resultsRow}>
          <Text style={styles.resultsText}>
            {visible.length} {visible.length === 1 ? 'report' : 'reports'}
          </Text>
          {filtersActive && (
            <Pressable onPress={clearFilters} hitSlop={10} accessibilityLabel="Clear all filters">
              <Text style={styles.clearText}>Clear filters</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );

  const emptyComponent =
    status === 'loading' ? (
      <Skeleton />
    ) : status === 'error' ? (
      <ErrorState message={errorMessage} onRetry={retry} />
    ) : (
      <EmptyState filtered={items.length > 0} onAction={() => setShowAdd(true)} onClear={clearFilters} />
    );

  return (
    <View style={styles.root}>
      <FlatList
        data={status === 'ready' ? visible : []}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ItemCard item={item} index={index} onPress={(i) => setSelectedId(i.id)} />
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
          colors={gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}
        >
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.fabText}>Report item</Text>
        </LinearGradient>
      </PressableScale>

      <Modal
        visible={showAdd}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAdd(false)}
      >
        <AddItemScreen
          initialName={lastName}
          onClose={() => setShowAdd(false)}
          onCreated={handleCreated}
        />
      </Modal>

      <Modal
        visible={!!selected}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedId(null)}
      >
        {selected && (
          <ItemDetailScreen
            item={selected}
            resolving={claimingId === selected.id}
            onClose={() => setSelectedId(null)}
            onResolve={handleResolve}
          />
        )}
      </Modal>

      <Toast toast={toast} onHide={() => setToast(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingBottom: 120 },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    marginTop: 18,
    marginBottom: 14,
    marginHorizontal: 20,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: 0 },

  resultsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  resultsText: { fontSize: 13.5, color: colors.muted },
  clearText: { fontSize: 13.5, fontWeight: '700', color: colors.brand },

  fabContainer: {
    position: 'absolute',
    right: 20,
    bottom: Platform.OS === 'ios' ? 34 : 24,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 54,
    paddingLeft: 16,
    paddingRight: 22,
    borderRadius: 27,
    ...shadow,
    shadowColor: colors.brand,
    shadowOpacity: 0.5,
  },
  fabText: { color: '#fff', fontSize: 15.5, fontWeight: '800' },
});
