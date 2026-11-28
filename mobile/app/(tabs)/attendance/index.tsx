import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, ChevronLeft, ChevronRight, Check, CheckCheck, RefreshCw } from 'lucide-react-native';
import { THEME, formatINR } from '../../../src/constants/theme';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { LoadingState } from '../../../components/LoadingState';
import { EmptyState } from '../../../components/EmptyState';
import { apiRequest } from '../../../src/services/api';
import { SyncService } from '../../../src/services/syncService';
import { cacheWorkers, queueAttendanceOperation } from '../../../src/database/sqlite';
import { IWorker } from '../../../src/types';

export default function AttendanceScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Current selected date (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });

  const [syncing, setSyncing] = useState(false);

  // Fetch active workers
  const { data: workersData, isLoading: workersLoading } = useQuery({
    queryKey: ['workers-active'],
    queryFn: async () => {
      const res = await apiRequest('/workers?isActive=true');
      if (res.data) {
        // Cache to local SQLite for offline access
        cacheWorkers(res.data).catch(() => {});
      }
      return res;
    },
  });

  // Fetch attendance for selected date
  const { data: attendanceData, isLoading: attLoading, refetch, isRefetching } = useQuery({
    queryKey: ['attendance-date', selectedDate],
    queryFn: () => apiRequest(`/attendance?date=${selectedDate}`),
  });

  const workers: IWorker[] = workersData?.data || [];
  const attendanceList: any[] = attendanceData?.data || [];

  // Map workerId -> attendance record
  const attendanceMap = new Map<string, any>();
  for (const a of attendanceList) {
    const wId = typeof a.workerId === 'object' ? a.workerId?._id : a.workerId;
    if (wId) attendanceMap.set(wId, a);
  }

  // Mutation to mark attendance
  const markMutation = useMutation({
    mutationFn: async ({ workerId, status }: { workerId: string; status: string }) => {
      try {
        return await apiRequest('/attendance', {
          method: 'POST',
          body: JSON.stringify({
            workerId,
            date: selectedDate,
            status,
          }),
        });
      } catch (err: any) {
        // If network offline, queue into SQLite
        await queueAttendanceOperation({
          action: 'mark',
          payload: { workerId, date: selectedDate, status },
        });
        Alert.alert('Saved Offline', 'Attendance recorded locally. It will automatically sync when online.');
        return { offline: true };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-date', selectedDate] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  // Mutation to mark all present
  const bulkMarkAllMutation = useMutation({
    mutationFn: async () => {
      const records = workers.map((w) => ({
        workerId: w._id,
        status: 'present' as const,
      }));

      try {
        return await apiRequest('/attendance/bulk', {
          method: 'POST',
          body: JSON.stringify({
            date: selectedDate,
            records,
          }),
        });
      } catch (err: any) {
        await queueAttendanceOperation({
          action: 'bulk',
          payload: { date: selectedDate, records },
        });
        Alert.alert('Saved Offline', 'Bulk attendance recorded locally. Will sync automatically.');
        return { offline: true };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-date', selectedDate] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const res = await SyncService.syncPendingQueue();
      Alert.alert(
        'Offline Sync Status',
        `Synced: ${res.synced}\nFailed: ${res.failed}\nConflicts: ${res.conflicts}`
      );
      refetch();
    } finally {
      setSyncing(false);
    }
  };

  const changeDateBy = (days: number) => {
    const cur = new Date(selectedDate);
    cur.setDate(cur.getDate() + days);
    setSelectedDate(cur.toISOString().split('T')[0]);
  };

  const renderWorkerAttendanceItem = ({ item }: { item: IWorker }) => {
    const att = attendanceMap.get(item._id);
    const currentStatus = att ? att.status : null;

    return (
      <Card style={styles.workerItem}>
        <View style={styles.itemInfo}>
          <Text style={styles.workerName}>{item.name}</Text>
          <Text style={styles.workerSub}>
            Code: {item.workerCode} • Daily: {formatINR(item.workerDailyWagePaise)}
          </Text>
        </View>

        <View style={styles.statusButtons}>
          <TouchableOpacity
            style={[
              styles.statusBtn,
              currentStatus === 'present' && styles.statusBtnPresent,
            ]}
            onPress={() => markMutation.mutate({ workerId: item._id, status: 'present' })}
          >
            <Text
              style={[
                styles.statusText,
                currentStatus === 'present' && styles.statusTextActive,
              ]}
            >
              P (1.0)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.statusBtn,
              currentStatus === 'half_day' && styles.statusBtnHalf,
            ]}
            onPress={() => markMutation.mutate({ workerId: item._id, status: 'half_day' })}
          >
            <Text
              style={[
                styles.statusText,
                currentStatus === 'half_day' && styles.statusTextActive,
              ]}
            >
              H (0.5)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.statusBtn,
              currentStatus === 'absent' && styles.statusBtnAbsent,
            ]}
            onPress={() => markMutation.mutate({ workerId: item._id, status: 'absent' })}
          >
            <Text
              style={[
                styles.statusText,
                currentStatus === 'absent' && styles.statusTextActive,
              ]}
            >
              A (0.0)
            </Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  const presentCount = attendanceList.filter((a) => a.status === 'present').length;
  const halfDayCount = attendanceList.filter((a) => a.status === 'half_day').length;
  const absentCount = attendanceList.filter((a) => a.status === 'absent').length;

  return (
    <View style={styles.container}>
      <Header
        title="Attendance"
        subtitle={`Date: ${selectedDate}`}
        rightAction={
          <TouchableOpacity
            style={styles.syncBtn}
            onPress={handleManualSync}
            disabled={syncing}
          >
            <RefreshCw size={18} color={THEME.colors.primaryNavy} />
          </TouchableOpacity>
        }
      />

      {/* Date Selector */}
      <View style={styles.dateSelector}>
        <TouchableOpacity style={styles.navBtn} onPress={() => changeDateBy(-1)}>
          <ChevronLeft size={20} color={THEME.colors.primaryNavy} />
        </TouchableOpacity>
        <View style={styles.dateDisplay}>
          <Calendar size={18} color={THEME.colors.primaryBlue} style={{ marginRight: 6 }} />
          <Text style={styles.dateText}>{selectedDate}</Text>
        </View>
        <TouchableOpacity style={styles.navBtn} onPress={() => changeDateBy(1)}>
          <ChevronRight size={20} color={THEME.colors.primaryNavy} />
        </TouchableOpacity>
      </View>

      {/* Day Overview Strip */}
      <View style={styles.statsStrip}>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: THEME.colors.success }]}>{presentCount}</Text>
          <Text style={styles.statLabel}>Present</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: THEME.colors.warning }]}>{halfDayCount}</Text>
          <Text style={styles.statLabel}>Half Day</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: THEME.colors.error }]}>{absentCount}</Text>
          <Text style={styles.statLabel}>Absent</Text>
        </View>
      </View>

      {/* Bulk action */}
      <View style={styles.bulkRow}>
        <Button
          title="Mark All Present (1.0)"
          onPress={() => bulkMarkAllMutation.mutate()}
          loading={bulkMarkAllMutation.isPending}
          variant="secondary"
          size="sm"
          icon={<CheckCheck size={16} color={THEME.colors.primaryNavy} />}
          style={{ flex: 1 }}
        />
      </View>

      {workersLoading || attLoading ? (
        <LoadingState message="Loading attendance records..." />
      ) : (
        <FlatList
          data={workers}
          keyExtractor={(item) => item._id}
          renderItem={renderWorkerAttendanceItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <EmptyState
              title="No active workers"
              description="Please add active workers to record attendance."
              actionTitle="Add Worker"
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
  syncBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  statsStrip: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: THEME.colors.border,
  },
  bulkRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  workerItem: {
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryText,
  },
  workerSub: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  statusButtons: {
    flexDirection: 'row',
    marginLeft: 10,
  },
  statusBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    backgroundColor: THEME.colors.white,
    marginLeft: 6,
  },
  statusBtnPresent: {
    backgroundColor: THEME.colors.success,
    borderColor: THEME.colors.success,
  },
  statusBtnHalf: {
    backgroundColor: THEME.colors.warning,
    borderColor: THEME.colors.warning,
  },
  statusBtnAbsent: {
    backgroundColor: THEME.colors.error,
    borderColor: THEME.colors.error,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.secondaryText,
  },
  statusTextActive: {
    color: THEME.colors.white,
  },
});
