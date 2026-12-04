import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Search, X, Users, UserCheck, UserX } from 'lucide-react-native';
import { THEME } from '../../../src/constants/theme';
import { AppHeader } from '../../../components/AppHeader';
import { WorkerCard } from '../../../components/WorkerCard';
import { LoadingState } from '../../../components/LoadingState';
import { EmptyState } from '../../../components/EmptyState';
import { apiRequest } from '../../../src/services/api';
import { IWorker } from '../../../src/types';

type FilterType = 'all' | 'active' | 'inactive';

export default function WorkersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<FilterType>('all');

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['workers-list', search, filterActive],
    queryFn: () => {
      let query = `/workers?search=${encodeURIComponent(search)}`;
      if (filterActive === 'active') query += '&isActive=true';
      if (filterActive === 'inactive') query += '&isActive=false';
      return apiRequest(query);
    },
  });

  const workers: IWorker[] = data?.data || [];

  const filterChips: { id: FilterType; label: string; count?: number }[] = [
    { id: 'all', label: 'All Workers', count: workers.length },
    { id: 'active', label: 'Active' },
    { id: 'inactive', label: 'Inactive' },
  ];

  const bottomPadding = Math.max(insets.bottom, 14) + 132;

  return (
    <View style={styles.container}>
      {/* Safe Area Header */}
      <AppHeader
        title="Workers"
        subtitle={`${workers.length} registered personnel`}
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/workers/add')}
          >
            <Plus size={16} color={THEME.colors.white} strokeWidth={2.5} />
            <Text style={styles.addBtnText}>Add Worker</Text>
          </TouchableOpacity>
        }
      />

      {/* Search Bar & Filter Chips */}
      <View style={styles.filterSection}>
        <View style={styles.searchBar}>
          <Search size={18} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search workers by name, phone or code..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            clearButtonMode="while-editing"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={16} color="#94A3B8" />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.chipRow}>
          {filterChips.map((chip) => {
            const isSelected = filterActive === chip.id;
            return (
              <TouchableOpacity
                key={chip.id}
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => setFilterActive(chip.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Worker List */}
      {isLoading ? (
        <LoadingState message="Loading workforce directory..." />
      ) : (
        <FlatList
          data={workers}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPadding },
            workers.length === 0 && { flex: 1 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          renderItem={({ item }) => {
            const designationName =
              typeof item.designationId === 'object'
                ? item.designationId?.name
                : 'Worker';

            return (
              <WorkerCard
                id={item._id}
                name={item.name}
                workerId={item.workerCode}
                designationName={designationName}
                dailyWagePaise={item.workerDailyWagePaise}
                outstandingBalancePaise={(item as any).outstandingBalancePaise || 0}
                isActive={item.isActive}
                onPress={() => router.push(`/workers/${item._id}`)}
              />
            );
          }}
          ListEmptyComponent={
            <EmptyState
              title={search ? 'No Workers Found' : 'No Workers Registered'}
              message={
                search
                  ? `No workers match "${search}". Try searching by another keyword.`
                  : 'Start by registering your first worker to the platform.'
              }
              actionLabel="Add Worker"
              onAction={() => router.push('/workers/add')}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.primaryBlue,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 4,
    ...THEME.shadows.subtle,
  },
  addBtnText: {
    color: THEME.colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  filterSection: {
    paddingHorizontal: THEME.spacing.screenPadding,
    marginBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 42,
    ...THEME.shadows.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: THEME.colors.primaryText,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  chipActive: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  chipTextActive: {
    color: THEME.colors.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingTop: 4,
  },
});
