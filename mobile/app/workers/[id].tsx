import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  User,
  Phone,
  Calendar,
  IndianRupee,
  Wallet,
  ArrowDownLeft,
  FileText,
  Clock,
  ShieldCheck,
  Power,
  ChevronRight,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { KPIStatCard } from '../../components/KPIStatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { TransactionCard } from '../../components/TransactionCard';
import { Button } from '../../components/Button';
import { LoadingState } from '../../components/LoadingState';
import { apiRequest } from '../../src/services/api';
import { generateWorkerPaymentReceiptHtml, exportOrSharePdf } from '../../src/services/pdf';

type WorkerTab = 'overview' | 'attendance' | 'transactions' | 'details';

export default function WorkerProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  const handleExportReceiptPdf = async (tx: any) => {
    try {
      const designationName =
        typeof worker?.designationId === 'object'
          ? worker?.designationId?.name
          : 'Worker';

      const html = generateWorkerPaymentReceiptHtml({
        receiptNumber: `PAY-${tx._id.slice(-6).toUpperCase()}`,
        paymentDate: tx.date || tx.paymentDate || new Date().toISOString(),
        worker: {
          workerCode: worker.workerCode,
          name: worker.name,
          designationName,
          phone: worker.phone,
        },
        transaction: {
          amountPaise: tx.amountPaise,
          type: tx.type,
          paymentMethod: tx.paymentMethod,
          transactionReference: tx.transactionReference,
          notes: tx.notes,
        },
      });

      const fileName = `Niyojan_Receipt_${worker.workerCode}_${tx._id.slice(-6).toUpperCase()}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: `Share Payment Receipt - ${worker.name}`,
      });
    } catch (err: any) {
      console.log('PDF error:', err);
    }
  };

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
        <Text style={{ textAlign: 'center', marginTop: 40, color: THEME.colors.secondaryText }}>
          Worker not found
        </Text>
      </View>
    );
  }

  const designationName =
    typeof worker.designationId === 'object' ? worker.designationId?.name : 'Worker';

  const initials = worker.name
    ? worker.name
        .split(' ')
        .map((n: string) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'W';

  const handleCall = () => {
    if (worker.phone) {
      Linking.openURL(`tel:${worker.phone}`);
    }
  };

  const toggleStatus = () => {
    Alert.alert(
      worker.isActive ? 'Deactivate Worker' : 'Activate Worker',
      worker.isActive
        ? 'Deactivating will exclude this worker from active daily attendance rolls.'
        : 'Activating will include this worker in active workforce rolls.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: worker.isActive ? 'Deactivate' : 'Activate',
          style: worker.isActive ? 'destructive' : 'default',
          onPress: () => statusMutation.mutate(!worker.isActive),
        },
      ]
    );
  };

  const tabs: { id: WorkerTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'transactions', label: 'Ledger' },
    { id: 'details', label: 'Details' },
  ];

  const bottomPadding = Math.max(insets.bottom, 14) + 132;

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <Header
        title={worker.name}
        subtitle={`Code: ${worker.workerCode} • ${designationName}`}
        showBack
        rightAction={
          <StatusBadge
            status={worker.isActive ? 'active' : 'inactive'}
            label={worker.isActive ? 'Active' : 'Inactive'}
          />
        }
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
      >
        {/* Profile Card */}
        <Card style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{worker.name}</Text>
              <Text style={styles.profileSub}>
                ID: #{worker.workerCode} • {designationName}
              </Text>

              {worker.phone ? (
                <TouchableOpacity
                  style={styles.phoneChip}
                  onPress={handleCall}
                  activeOpacity={0.7}
                >
                  <Phone size={12} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
                  <Text style={styles.phoneText}>{worker.phone}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <View style={styles.profileActionsRow}>
            <TouchableOpacity
              style={styles.statementBtn}
              onPress={() => router.push(`/workers/statement?workerId=${worker._id}`)}
              activeOpacity={0.8}
            >
              <FileText size={14} color={THEME.colors.primaryNavy} style={{ marginRight: 6 }} />
              <Text style={styles.statementBtnText}>Statement</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusToggleBtn,
                worker.isActive ? styles.statusBtnActive : styles.statusBtnInactive,
              ]}
              onPress={toggleStatus}
              activeOpacity={0.8}
            >
              <Power
                size={14}
                color={worker.isActive ? THEME.colors.danger : THEME.colors.success}
                style={{ marginRight: 4 }}
              />
              <Text
                style={[
                  styles.statusToggleText,
                  { color: worker.isActive ? THEME.colors.danger : THEME.colors.success },
                ]}
              >
                {worker.isActive ? 'Deactivate' : 'Activate'}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Segmented Navigation Tabs */}
        <View style={styles.tabsContainer}>
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabButton, isSelected && styles.tabButtonActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.tabButtonText, isSelected && styles.tabButtonTextActive]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            {/* Financial Summary KPI Cards */}
            <View style={styles.kpiRow}>
              <KPIStatCard
                label="Total Wages Earned"
                value={financials?.totalEarnedPaise || 0}
                sublabel="Cumulative work earnings"
                icon={<IndianRupee size={16} color={THEME.colors.primaryBlue} />}
                iconBgColor={THEME.colors.lightBlue}
              />
              <KPIStatCard
                label="Total Payments Received"
                value={financials?.totalReceivedPaise || 0}
                sublabel="Disbursed to date"
                icon={<Wallet size={16} color={THEME.colors.success} />}
                iconBgColor={THEME.colors.successBg}
              />
            </View>

            <View style={styles.kpiRow}>
              <KPIStatCard
                label="Pending Wages to Pay"
                value={financials?.outstandingWagePaise || 0}
                sublabel={
                  (financials?.outstandingWagePaise || 0) > 0
                    ? 'Pending payout'
                    : 'All settled'
                }
                icon={<Clock size={16} color={THEME.colors.danger} />}
                iconBgColor={THEME.colors.dangerBg}
                badgeText={(financials?.outstandingWagePaise || 0) > 0 ? 'Due' : 'Settled'}
                badgeVariant={(financials?.outstandingWagePaise || 0) > 0 ? 'danger' : 'success'}
              />
              <KPIStatCard
                label="Advance Given / Balance"
                value={financials?.advanceBalancePaise || 0}
                sublabel="Carried forward advance"
                icon={<ArrowDownLeft size={16} color={THEME.colors.warning} />}
                iconBgColor={THEME.colors.warningBg}
              />
            </View>

            {/* Quick Actions */}
            <View style={styles.actionBtnRow}>
              <Button
                title="Pay / Advance"
                size="md"
                onPress={() =>
                  router.push(`/finance/record-payment?workerId=${worker._id}`)
                }
                style={{ flex: 1 }}
              />
              <Button
                title="Statement (PDF)"
                size="md"
                variant="outline"
                icon={<FileText size={16} color={THEME.colors.primaryNavy} />}
                onPress={() => router.push(`/workers/statement?id=${worker._id}`)}
                style={{ flex: 1 }}
              />
            </View>

            {/* Rate & Wage Snapshot */}
            <Card style={styles.rateCard}>
              <Text style={styles.rateCardTitle}>Contract & Daily Rates</Text>
              <View style={styles.rateRow}>
                <Text style={styles.rateLabel}>Company Daily Rate</Text>
                <Text style={styles.rateVal}>
                  {formatINR(worker.companyDailyRatePaise)}/day
                </Text>
              </View>
              <View style={styles.rateDivider} />
              <View style={styles.rateRow}>
                <Text style={styles.rateLabel}>Worker Daily Wage</Text>
                <Text style={styles.rateVal}>
                  {formatINR(worker.workerDailyWagePaise)}/day
                </Text>
              </View>
            </Card>
          </View>
        )}

        {/* Tab 2: Attendance */}
        {activeTab === 'attendance' && (
          <View style={styles.tabContent}>
            <View style={styles.kpiRow}>
              <KPIStatCard
                label="Days Present"
                rawText={`${attendanceStats?.presentDays || 0}`}
                sublabel="Full work days"
                icon={<Calendar size={16} color={THEME.colors.success} />}
                iconBgColor={THEME.colors.successBg}
              />
              <KPIStatCard
                label="Days Absent"
                rawText={`${attendanceStats?.absentDays || 0}`}
                sublabel="Unexcused leaves"
                icon={<Clock size={16} color={THEME.colors.danger} />}
                iconBgColor={THEME.colors.dangerBg}
              />
            </View>

            <Card style={styles.rateCard}>
              <Text style={styles.rateCardTitle}>Recent Attendance Log</Text>
              {attData?.data?.length > 0 ? (
                attData.data.slice(0, 10).map((att: any) => (
                  <View key={att._id} style={styles.attRow}>
                    <Text style={styles.attDate}>{att.date}</Text>
                    <StatusBadge status={att.status} size="sm" />
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>No attendance records found yet</Text>
              )}
            </Card>
          </View>
        )}

        {/* Tab 3: Transactions / Ledger */}
        {activeTab === 'transactions' && (
          <View style={styles.tabContent}>
            <View style={{ marginBottom: 10 }}>
              <Button
                title="+ Record Payment / Advance"
                size="sm"
                onPress={() =>
                  router.push(`/finance/record-payment?workerId=${worker._id}`)
                }
              />
            </View>

            {txData?.data?.length > 0 ? (
              txData.data.map((tx: any) => (
                <TransactionCard
                  key={tx._id}
                  type={tx.type}
                  title={tx.notes || (tx.type === 'advance' ? 'Advance Payment' : 'Wage Payout')}
                  subtitle="Tap to Download PDF Receipt"
                  date={tx.date}
                  amountPaise={tx.amountPaise}
                  paymentMethod={tx.paymentMethod}
                  status={tx.isReversed ? 'Reversed' : 'Completed'}
                  onPress={() => handleExportReceiptPdf(tx)}
                />
              ))
            ) : (
              <Card style={{ padding: 24, alignItems: 'center' }}>
                <Text style={styles.emptyText}>No transactions recorded for this worker</Text>
              </Card>
            )}
          </View>
        )}

        {/* Tab 4: Details */}
        {activeTab === 'details' && (
          <View style={styles.tabContent}>
            <Card style={styles.rateCard}>
              <Text style={styles.rateCardTitle}>Employment Profile</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Worker Name</Text>
                <Text style={styles.detailVal}>{worker.name}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Worker Code</Text>
                <Text style={styles.detailVal}>#{worker.workerCode}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Designation</Text>
                <Text style={styles.detailVal}>{designationName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone Number</Text>
                <Text style={styles.detailVal}>{worker.phone || 'N/A'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Employment Status</Text>
                <Text
                  style={[
                    styles.detailVal,
                    { color: worker.isActive ? THEME.colors.success : THEME.colors.danger },
                  ]}
                >
                  {worker.isActive ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </Card>
          </View>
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
  scrollContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingTop: 8,
  },
  profileCard: {
    padding: 16,
    marginBottom: 12,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: THEME.colors.softBlueSurface,
    borderWidth: 1.5,
    borderColor: '#D8E5FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  profileSub: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  phoneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  phoneText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.colors.primaryBlue,
  },
  profileActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
  },
  statementBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    flex: 1,
  },
  statementBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  statusToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    flex: 1,
  },
  statusBtnActive: {
    backgroundColor: '#FEE2E2',
  },
  statusBtnInactive: {
    backgroundColor: '#DCFCE7',
  },
  statusToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.white,
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.subtle,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: THEME.colors.primaryBlue,
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  tabButtonTextActive: {
    color: THEME.colors.white,
    fontWeight: '700',
  },
  tabContent: {
    gap: 8,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 6,
  },
  rateCard: {
    padding: 14,
    marginVertical: 4,
  },
  rateCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginBottom: 10,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  rateLabel: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
  },
  rateVal: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  rateDivider: {
    height: 1,
    backgroundColor: THEME.colors.border,
    marginVertical: 2,
  },
  attRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  attDate: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
  },
  detailVal: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  emptyText: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    paddingVertical: 12,
  },
});
