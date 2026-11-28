import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Filter, Phone, User } from 'lucide-react-native';
import { THEME, formatINR } from '../../../src/constants/theme';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Badge } from '../../../components/Badge';
import { Input } from '../../../components/Input';
import { LoadingState } from '../../../components/LoadingState';
import { EmptyState } from '../../../components/EmptyState';
import { apiRequest } from '../../../src/services/api';
import { IWorker } from '../../../src/types';

export default function WorkersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<string>('all'); // 'all', 'active', 'inactive'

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

  const renderWorkerCard = ({ item }: { item: IWorker }) => {
    const designationName =
      typeof item.designationId === 'object' ? item.designationId?.name : 'Worker';

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push(`/workers/${item._id}`)}
      >
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
              <User size={20} color={THEME.colors.primaryNavy} />
            </View>
            <View style={styles.headerInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.workerName}>{item.name}</Text>
                <Badge
                  label={item.isActive ? 'Active' : 'Inactive'}
                  variant={item.isActive ? 'success' : 'neutral'}
                  size="sm"
                />
              </View>
              <Text style={styles.workerCode}>Code: {item.workerCode} • {designationName}</Text>
            </View>
          </View>

          <View style={styles.ratesContainer}>
            <View style={styles.rateBox}>
              <Text style={styles.rateLabel}>Company Rate</Text>
              <Text style={styles.rateValue}>{formatINR(item.companyDailyRatePaise)}/day</Text>
            </View>
            <View style={styles.rateDivider} />
            <View style={styles.rateBox}>
              <Text style={styles.rateLabel}>Worker Wage</Text>
              <Text style={styles.rateValue}>{formatINR(item.workerDailyWagePaise)}/day</Text>
            </View>
          </View>

          <View style={styles.footerRow}>
            <View style={styles.phoneContainer}>
              <Phone size={13} color={THEME.colors.secondaryText} />
              <Text style={styles.phoneText}>{item.phone}</Text>
            </View>
            <Text style={styles.viewDetailsText}>View Profile →</Text>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Workers"
        subtitle={`${workers.length} registered workers`}
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/workers/add')}
          >
            <Plus size={20} color={THEME.colors.white} />
          </TouchableOpacity>
        }
      />

      {/* Search & Filter Bar */}
      <View style={styles.searchBar}>
        <Input
          placeholder="Search by name, code, or phone..."
          value={search}
          onChangeText={setSearch}
          leftIcon={<Search size={18} color={THEME.colors.secondaryText} />}
          style={{ height: 42 }}
        />

        <View style={styles.filterPills}>
          <TouchableOpacity
            style={[styles.pill, filterActive === 'all' && styles.pillActive]}
            onPress={() => setFilterActive('all')}
          >
            <Text style={[styles.pillText, filterActive === 'all' && styles.pillTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, filterActive === 'active' && styles.pillActive]}
            onPress={() => setFilterActive('active')}
          >
            <Text style={[styles.pillText, filterActive === 'active' && styles.pillTextActive]}>
              Active
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, filterActive === 'inactive' && styles.pillActive]}
            onPress={() => setFilterActive('inactive')}
          >
            <Text style={[styles.pillText, filterActive === 'inactive' && styles.pillTextActive]}>
              Inactive
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <LoadingState message="Loading workers..." />
      ) : (
        <FlatList
          data={workers}
          keyExtractor={(item) => item._id}
          renderItem={renderWorkerCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <EmptyState
              title="No workers found"
              description="Add a worker or adjust your search filters."
              actionTitle="Add New Worker"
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  filterPills: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 4,
  },
  pill: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: THEME.colors.mainBackground,
    marginRight: 8,
  },
  pillActive: {
    backgroundColor: THEME.colors.primaryBlue,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  pillTextActive: {
    color: THEME.colors.white,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workerName: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.primaryText,
  },
  workerCode: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  ratesContainer: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.mainBackground,
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
  },
  rateBox: {
    flex: 1,
    alignItems: 'center',
  },
  rateDivider: {
    width: 1,
    backgroundColor: THEME.colors.border,
  },
  rateLabel: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginBottom: 2,
  },
  rateValue: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneText: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginLeft: 6,
  },
  viewDetailsText: {
    fontSize: 12,
    color: THEME.colors.primaryBlue,
    fontWeight: '600',
  },
});
