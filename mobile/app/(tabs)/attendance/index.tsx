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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCheck, RefreshCw, Check, Clock, X, Download } from 'lucide-react-native';
import { THEME } from '../../../src/constants/theme';
import { AppHeader } from '../../../components/AppHeader';
import { DateSelector } from '../../../components/DateSelector';
import { StatusBadge } from '../../../components/StatusBadge';
import { LoadingState } from '../../../components/LoadingState';
import { EmptyState } from '../../../components/EmptyState';
import { apiRequest } from '../../../src/services/api';
import { SyncService } from '../../../src/services/syncService';
import { cacheWorkers, queueAttendanceOperation } from '../../../src/database/sqlite';
import { IWorker } from '../../../src/types';
import { generateAttendanceReportHtml, exportOrSharePdf } from '../../../src/services/pdf';

export default function AttendanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [selectedDateObj, setSelectedDateObj] = useState(new Date());
  const selectedDate = selectedDateObj.toISOString().split('T')[0];

  const [syncing, setSyncing] = useState(false);

  // Fetch active workers
  const { data: workersData, isLoading: workersLoading } = useQuery({
    queryKey: ['workers-active'],
    queryFn: async () => {
      const res = await apiRequest('/workers?isActive=true');
      if (res.data) {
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

  const attendanceMap = new Map<string, any>();
  for (const a of attendanceList) {
    const wId = typeof a.workerId === 'object' ? a.workerId?._id : a.workerId;
    if (wId) attendanceMap.set(wId, a);
  }

  // Mutation to mark individual attendance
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
        await queueAttendanceOperation({
          action: 'mark',
          payload: { workerId, date: selectedDate, status },
        });
        Alert.alert(
          'Saved Offline',
          'Attendance stored locally in SQLite and queued to sync when online.'
        );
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
      return apiRequest('/attendance/bulk', {
        method: 'POST',
        body: JSON.stringify({
          date: selectedDate,
          records,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-date', selectedDate] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await SyncService.syncPendingQueue();
      Alert.alert(
        'Offline Synchronization',
        `Synced: ${res.synced}\nFailed: ${res.failed}\nConflicts: ${res.conflicts}`
      );
      refetch();
    } catch (err: any) {
      Alert.alert('Sync Error', err.message || 'Synchronization failed');
    } finally {
      setSyncing(false);
    }
  };

  // Calculate attendance counters
  let presentCount = 0;
  let halfDayCount = 0;
  let absentCount = 0;
  let unmarkedCount = 0;

  for (const w of workers) {
    const record = attendanceMap.get(w._id);
    if (!record) {
      unmarkedCount++;
    } else if (record.status === 'present') {
      presentCount++;
    } else if (record.status === 'half_day') {
      halfDayCount++;
    } else if (record.status === 'absent') {
      absentCount++;
    }
  }

  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const summary = workers.map((w: any) => {
        const rec = attendanceMap.get(w._id);
        const isPres = rec?.status === 'present';
        const isHalf = rec?.status === 'half_day';
        const isAbs = rec?.status === 'absent';
        return {
          workerCode: w.workerCode,
          name: w.name,
          designation: typeof w.designationId === 'object' ? w.designationId?.name : 'Worker',
          presentDays: isPres ? 1 : 0,
          halfDays: isHalf ? 1 : 0,
          absentDays: isAbs ? 1 : 0,
          effectiveDays: isPres ? 1 : isHalf ? 0.5 : 0,
          totalWorkerWagesPaise: isPres
            ? w.workerDailyWagePaise
            : isHalf
            ? Math.round(w.workerDailyWagePaise / 2)
            : 0,
          totalCompanyAmountPaise: isPres
            ? w.companyDailyRatePaise
            : isHalf
            ? Math.round(w.companyDailyRatePaise / 2)
            : 0,
        };
      });

      const effectiveUnits = presentCount + halfDayCount * 0.5;
      const rate = workers.length > 0 ? Math.round((effectiveUnits / workers.length) * 100) : 0;

      const html = generateAttendanceReportHtml({
        periodStart: selectedDate,
        periodEnd: selectedDate,
        totalWorkers: workers.length,
        totalPresentUnits: presentCount,
        totalHalfDays: halfDayCount,
        totalAbsentDays: absentCount,
        totalEffectiveDays: effectiveUnits,
        attendancePercentage: rate,
        workerSummary: summary,
      });

      const fileName = `Niyojan_Attendance_${selectedDate}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: `Share Attendance - ${selectedDate}`,
      });
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export attendance PDF');
    } finally {
      setExportingPdf(false);
    }
  };

  const bottomPadding = Math.max(insets.bottom, 14) + 132;

  return (
    <View style={styles.container}>
      {/* Safe Area Header */}
      <AppHeader
        title="Attendance"
        subtitle={`Roll call for ${selectedDate}`}
        rightAction={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TouchableOpacity
              style={styles.syncBtn}
              onPress={handleExportPdf}
              disabled={exportingPdf}
              activeOpacity={0.7}
            >
              <Download size={14} color={THEME.colors.primaryNavy} />
              <Text style={[styles.syncBtnText, { color: THEME.colors.primaryNavy }]}>PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.syncBtn}
              onPress={handleSync}
              disabled={syncing}
              activeOpacity={0.7}
            >
              <RefreshCw size={14} color={THEME.colors.primaryBlue} />
              <Text style={styles.syncBtnText}>{syncing ? '...' : 'Sync'}</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <View style={styles.topSection}>
        {/* Calendar Day Selector */}
        <DateSelector
          selectedDate={selectedDateObj}
          onSelectDate={(newDate) => setSelectedDateObj(newDate)}
        />

        {/* Attendance Summary Stat Row */}
        <View style={styles.statsSummaryRow}>
          <View style={[styles.statBox, styles.statBoxTotal]}>
            <Text style={styles.statBoxVal}>{workers.length}</Text>
            <Text style={styles.statBoxLabel}>Total</Text>
          </View>

          <View style={[styles.statBox, styles.statBoxPresent]}>
            <Text style={[styles.statBoxVal, { color: THEME.colors.success }]}>
              {presentCount}
            </Text>
            <Text style={styles.statBoxLabel}>Present</Text>
          </View>

          <View style={[styles.statBox, styles.statBoxHalf]}>
            <Text style={[styles.statBoxVal, { color: THEME.colors.warning }]}>
              {halfDayCount}
            </Text>
            <Text style={styles.statBoxLabel}>Half Day</Text>
          </View>

          <View style={[styles.statBox, styles.statBoxAbsent]}>
            <Text style={[styles.statBoxVal, { color: THEME.colors.danger }]}>
              {absentCount}
            </Text>
            <Text style={styles.statBoxLabel}>Absent</Text>
          </View>
        </View>

        {/* Bulk Action Bar */}
        <View style={styles.bulkRow}>
          <Text style={styles.listSectionTitle}>Daily Roster ({workers.length})</Text>

          <TouchableOpacity
            style={styles.bulkAllBtn}
            activeOpacity={0.8}
            disabled={bulkMarkAllMutation.isPending || workers.length === 0}
            onPress={() => bulkMarkAllMutation.mutate()}
          >
            <CheckCheck size={14} color={THEME.colors.success} style={{ marginRight: 4 }} />
            <Text style={styles.bulkAllBtnText}>Mark All Present</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Worker Attendance Cards List */}
      {workersLoading || attLoading ? (
        <LoadingState message="Loading daily attendance roster..." />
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
            const record = attendanceMap.get(item._id);
            const currentStatus = record?.status;

            const designationName =
              typeof item.designationId === 'object'
                ? item.designationId?.name
                : 'Worker';

            const initials = item.name
              ? item.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              : 'W';

            return (
              <View style={styles.workerRowCard}>
                <View style={styles.workerInfoCol}>
                  <View style={styles.avatarMini}>
                    <Text style={styles.avatarMiniText}>{initials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.workerName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.workerMeta}>
                      #{item.workerCode} • {designationName}
                    </Text>
                  </View>
                  {currentStatus ? (
                    <StatusBadge status={currentStatus} size="sm" />
                  ) : (
                    <View style={styles.unmarkedBadge}>
                      <Text style={styles.unmarkedText}>Pending</Text>
                    </View>
                  )}
                </View>

                {/* 3 One-Tap Status Controls */}
                <View style={styles.actionsGroup}>
                  <TouchableOpacity
                    style={[
                      styles.statusActionBtn,
                      currentStatus === 'present' && styles.btnActivePresent,
                    ]}
                    activeOpacity={0.7}
                    onPress={() =>
                      markMutation.mutate({ workerId: item._id, status: 'present' })
                    }
                  >
                    <Check
                      size={14}
                      color={
                        currentStatus === 'present'
                          ? THEME.colors.white
                          : THEME.colors.success
                      }
                      strokeWidth={3}
                    />
                    <Text
                      style={[
                        styles.statusActionText,
                        currentStatus === 'present'
                          ? styles.textActive
                          : { color: THEME.colors.success },
                      ]}
                    >
                      Present
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.statusActionBtn,
                      currentStatus === 'half_day' && styles.btnActiveHalf,
                    ]}
                    activeOpacity={0.7}
                    onPress={() =>
                      markMutation.mutate({ workerId: item._id, status: 'half_day' })
                    }
                  >
                    <Clock
                      size={13}
                      color={
                        currentStatus === 'half_day'
                          ? THEME.colors.white
                          : THEME.colors.warning
                      }
                    />
                    <Text
                      style={[
                        styles.statusActionText,
                        currentStatus === 'half_day'
                          ? styles.textActive
                          : { color: THEME.colors.warning },
                      ]}
                    >
                      Half Day
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.statusActionBtn,
                      currentStatus === 'absent' && styles.btnActiveAbsent,
                    ]}
                    activeOpacity={0.7}
                    onPress={() =>
                      markMutation.mutate({ workerId: item._id, status: 'absent' })
                    }
                  >
                    <X
                      size={14}
                      color={
                        currentStatus === 'absent'
                          ? THEME.colors.white
                          : THEME.colors.danger
                      }
                      strokeWidth={2.8}
                    />
                    <Text
                      style={[
                        styles.statusActionText,
                        currentStatus === 'absent'
                          ? styles.textActive
                          : { color: THEME.colors.danger },
                      ]}
                    >
                      Absent
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              title="No Active Workers"
              message="Register active workers to record daily attendance."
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
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  syncBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  topSection: {
    paddingHorizontal: THEME.spacing.screenPadding,
    marginBottom: 6,
  },
  statsSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
    marginBottom: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: THEME.colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingVertical: 8,
    alignItems: 'center',
    ...THEME.shadows.subtle,
  },
  statBoxTotal: {
    backgroundColor: THEME.colors.white,
  },
  statBoxPresent: {
    backgroundColor: THEME.colors.successBg,
    borderColor: '#DCFCE7',
  },
  statBoxHalf: {
    backgroundColor: THEME.colors.warningBg,
    borderColor: '#FEF3C7',
  },
  statBoxAbsent: {
    backgroundColor: THEME.colors.dangerBg,
    borderColor: '#FEE2E2',
  },
  statBoxVal: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  statBoxLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
    marginTop: 1,
  },
  bulkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
  listSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  bulkAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  bulkAllBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.success,
  },
  listContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingTop: 4,
  },
  workerRowCard: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: 12,
    marginVertical: 4,
    ...THEME.shadows.subtle,
  },
  workerInfoCol: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarMini: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarMiniText: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  workerName: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  workerMeta: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 1,
  },
  unmarkedBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  unmarkedText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  actionsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  statusActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 4,
  },
  btnActivePresent: {
    backgroundColor: THEME.colors.success,
    borderColor: THEME.colors.success,
  },
  btnActiveHalf: {
    backgroundColor: THEME.colors.warning,
    borderColor: THEME.colors.warning,
  },
  btnActiveAbsent: {
    backgroundColor: THEME.colors.danger,
    borderColor: THEME.colors.danger,
  },
  statusActionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  textActive: {
    color: THEME.colors.white,
  },
});
