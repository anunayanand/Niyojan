import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User,
  Phone,
  Calendar,
  IndianRupee,
  Wallet,
  ArrowDownLeft,
  FileText,
  Clock,
  ShieldAlert,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { LoadingState } from '../../components/LoadingState';
import { apiRequest } from '../../src/services/api';

type WorkerTab = 'overview' | 'attendance' | 'transactions' | 'details';

export default function WorkerProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<WorkerTab>('overview');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['worker-summary', id],
    queryFn: () => apiRequest(`/workers/${id}/summary`),
  });

  const { data: attData } = useQuery({
    queryKey: ['worker-attendance', id],
    queryFn: () => apiRequest(`/workers/${id}/attendance`),
    enabled: activeTab === 'attendance',
  });

  const { data: txData } = useQuery({
    queryKey: ['worker-transactions', id],
    queryFn: () => apiRequest(`/workers/${id}/transactions`),
    enabled: activeTab === 'transactions',
  });

  const statusMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      apiRequest(`/workers/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worker-summary', id] });
      queryClient.invalidateQueries({ queryKey: ['workers-list'] });
    },
  });

  if (isLoading) {
    return <LoadingState message="Loading worker profile..." />;
  }

  const worker = data?.data?.worker;
  const attendanceStats = data?.data?.attendance;
  const financials = data?.data?.financials;

  if (!worker) {
    return (
      <View style={styles.container}>
        <Header title="Worker Profile" showBack />
        <Text style={{ textAlign: 'center', marginTop: 40 }}>Worker not found</Text>
      </View>
    );
  }

  const designationName =
    typeof worker.designationId === 'object' ? worker.designationId?.name : 'Worker';

  return (
    <View style={styles.container}>
      <Header
        title={worker.name}
        subtitle={`Code: ${worker.workerCode} • ${designationName}`}
        showBack
        rightAction={
          <Badge
            label={worker.isActive ? 'Active' : 'Inactive'}
            variant={worker.isActive ? 'success' : 'neutral'}
          />
        }
      />

      {/* Profile Tabs */}
      <View style={styles.tabsStrip}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'overview' && styles.tabItemActive]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>Overview</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'attendance' && styles.tabItemActive]}
          onPress={() => setActiveTab('attendance')}
        >
          <Text style={[styles.tabText, activeTab === 'attendance' && styles.tabTextActive]}>Attendance</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'transactions' && styles.tabItemActive]}
          onPress={() => setActiveTab('transactions')}
        >
          <Text style={[styles.tabText, activeTab === 'transactions' && styles.tabTextActive]}>Transactions</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'details' && styles.tabItemActive]}
          onPress={() => setActiveTab('details')}
        >
          <Text style={[styles.tabText, activeTab === 'details' && styles.tabTextActive]}>Details</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {activeTab === 'overview' && (
          <>
            {/* Rates Overview */}
            <Card style={styles.card}>
              <View style={styles.ratesRow}>
                <View style={styles.rateBox}>
                  <Text style={styles.rateLabel}>Company Daily Rate</Text>
                  <Text style={styles.rateVal}>{formatINR(worker.companyDailyRatePaise)}/day</Text>
                </View>
                <View style={styles.rateDivider} />
                <View style={styles.rateBox}>
                  <Text style={styles.rateLabel}>Worker Daily Wage</Text>
                  <Text style={styles.rateVal}>{formatINR(worker.workerDailyWagePaise)}/day</Text>
                </View>
              </View>
            </Card>

            {/* Financial Ledger Summary */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Financial Summary</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Total Earned Wages</Text>
                <Text style={styles.metricVal}>{formatINR(financials?.totalEarnedWagesPaise || 0)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Salary Payments Received</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.success }]}>
                  {formatINR(financials?.totalSalaryPaidPaise || 0)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Advances Received</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.warning }]}>
                  {formatINR(financials?.totalAdvancesPaise || 0)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Total Money Received</Text>
                <Text style={[styles.metricVal, { fontWeight: '700' }]}>
                  {formatINR(financials?.totalReceivedPaise || 0)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={[styles.metricLabel, { fontWeight: '700', color: THEME.colors.primaryNavy }]}>
                  Remaining Wages Due
                </Text>
                <Text style={[styles.metricVal, { color: THEME.colors.primaryBlue, fontSize: 16 }]}>
                  {formatINR(financials?.remainingWagesPaise || 0)}
                </Text>
              </View>
              {financials?.advanceBalancePaise > 0 ? (
                <View style={styles.metricRow}>
                  <Text style={[styles.metricLabel, { color: THEME.colors.warning }]}>
                    Excess Advance Balance (Carried Forward)
                  </Text>
                  <Text style={[styles.metricVal, { color: THEME.colors.warning }]}>
                    {formatINR(financials.advanceBalancePaise)}
                  </Text>
                </View>
              ) : null}
            </Card>

            {/* Attendance Counts */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Attendance Summary</Text>
              <View style={styles.statsRow}>
                <View style={styles.statCol}>
                  <Text style={[styles.statNum, { color: THEME.colors.success }]}>{attendanceStats?.presentDays || 0}</Text>
                  <Text style={styles.statLabel}>Present</Text>
                </View>
                <View style={styles.statCol}>
                  <Text style={[styles.statNum, { color: THEME.colors.warning }]}>{attendanceStats?.halfDays || 0}</Text>
                  <Text style={styles.statLabel}>Half Days</Text>
                </View>
                <View style={styles.statCol}>
                  <Text style={[styles.statNum, { color: THEME.colors.error }]}>{attendanceStats?.absentDays || 0}</Text>
                  <Text style={styles.statLabel}>Absent</Text>
                </View>
                <View style={styles.statCol}>
                  <Text style={[styles.statNum, { color: THEME.colors.primaryNavy }]}>{attendanceStats?.effectiveDays || 0}</Text>
                  <Text style={styles.statLabel}>Effective Days</Text>
                </View>
              </View>
            </Card>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <Button
                title="Pay Salary / Advance"
                onPress={() => router.push(`/finance/record-payment?workerId=${worker._id}`)}
                icon={<ArrowDownLeft size={18} color={THEME.colors.white} />}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Statement"
                variant="outline"
                onPress={() => router.push(`/workers/statement?id=${worker._id}`)}
                icon={<FileText size={18} color={THEME.colors.primaryNavy} />}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </>
        )}

        {activeTab === 'attendance' && (
          <View>
            {attData?.data?.map((a: any) => (
              <Card key={a._id} style={styles.listItem}>
                <View style={styles.listHeader}>
                  <Text style={styles.listTitle}>{a.date}</Text>
                  <Badge
                    label={a.status.replace('_', ' ')}
                    variant={a.status === 'present' ? 'success' : a.status === 'half_day' ? 'warning' : 'error'}
                    size="sm"
                  />
                </View>
                <View style={styles.metricRow}>
                  <Text style={styles.listSub}>Fraction: {a.attendanceFraction}</Text>
                  <Text style={styles.listSub}>Wage: {formatINR(a.workerWagePaise)}</Text>
                </View>
                {a.notes ? <Text style={styles.notesText}>Note: {a.notes}</Text> : null}
              </Card>
            ))}
          </View>
        )}

        {activeTab === 'transactions' && (
          <View>
            {txData?.data?.map((tx: any) => (
              <Card key={tx._id} style={styles.listItem}>
                <View style={styles.listHeader}>
                  <Text style={styles.listTitle}>{formatINR(tx.amountPaise)}</Text>
                  <Badge
                    label={tx.type.replace('_', ' ')}
                    variant={tx.type === 'advance' ? 'warning' : tx.type === 'reversal' ? 'error' : 'success'}
                    size="sm"
                  />
                </View>
                <Text style={styles.listSub}>
                  {tx.paymentMethod} • {tx.paymentDate?.split('T')[0]}
                </Text>
                {tx.transactionReference ? (
                  <Text style={styles.refText}>Ref: {tx.transactionReference}</Text>
                ) : null}
              </Card>
            ))}
          </View>
        )}

        {activeTab === 'details' && (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Worker Details</Text>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Worker Code</Text>
              <Text style={styles.metricVal}>{worker.workerCode}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Phone Number</Text>
              <Text style={styles.metricVal}>{worker.phone}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Designation</Text>
              <Text style={styles.metricVal}>{designationName}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Joining Date</Text>
              <Text style={styles.metricVal}>{worker.joiningDate?.split('T')[0]}</Text>
            </View>
            {worker.notes ? (
              <View style={{ marginTop: 8 }}>
                <Text style={styles.metricLabel}>Notes:</Text>
                <Text style={[styles.metricVal, { marginTop: 4 }]}>{worker.notes}</Text>
              </View>
            ) : null}

            <View style={{ marginTop: 24 }}>
              <Button
                title={worker.isActive ? 'Deactivate Worker' : 'Activate Worker'}
                variant={worker.isActive ? 'danger' : 'primary'}
                onPress={() => statusMutation.mutate(!worker.isActive)}
                loading={statusMutation.isPending}
              />
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  tabsStrip: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tabItem: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: THEME.colors.mainBackground,
    marginRight: 8,
  },
  tabItemActive: {
    backgroundColor: THEME.colors.primaryNavy,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  tabTextActive: {
    color: THEME.colors.white,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginBottom: 10,
  },
  ratesRow: {
    flexDirection: 'row',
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
    marginBottom: 4,
  },
  rateVal: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  metricLabel: {
    fontSize: 13,
    color: THEME.colors.primaryText,
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryText,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.border,
    marginVertical: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCol: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 8,
  },
  listItem: {
    padding: 14,
    marginBottom: 8,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  listSub: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  notesText: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    fontStyle: 'italic',
    marginTop: 4,
  },
  refText: {
    fontSize: 11,
    color: THEME.colors.primaryBlue,
    marginTop: 4,
  },
});
