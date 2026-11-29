import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Users,
  CalendarCheck,
  IndianRupee,
  Receipt,
  TrendingUp,
  AlertCircle,
  FileText,
  Wallet,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  UserCheck,
  UserX,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { AppHeader } from '../../components/AppHeader';
import { KPIStatCard } from '../../components/KPIStatCard';
import { SectionHeader } from '../../components/SectionHeader';
import { DateSelector } from '../../components/DateSelector';
import { ChartCard, AttendanceDonutChart, SmoothLineTrendChart } from '../../components/ChartCard';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { LoadingState } from '../../components/LoadingState';
import { ErrorState } from '../../components/ErrorState';
import { apiRequest } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { admin } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => apiRequest('/dashboard/summary'),
  });

  const { data: pendingData } = useQuery({
    queryKey: ['dashboard-pending'],
    queryFn: () => apiRequest('/dashboard/pending-actions'),
  });

  const { data: trendData } = useQuery({
    queryKey: ['dashboard-trends'],
    queryFn: () => apiRequest('/dashboard/profit-trend'),
  });

  if (isLoading) {
    return <LoadingState message="Loading workforce dashboard..." />;
  }

  if (error || !data?.success) {
    return <ErrorState message="Could not load dashboard data" onRetry={refetch} />;
  }

  const summary = data.data;
  const financials = summary.financials;

  const totalWorkers = summary.totalActiveWorkers || 0;
  const presentCount = summary.workersPresentToday || 0;
  const halfDayCount = summary.workersHalfDayToday || 0;
  const absentCount = Math.max(0, totalWorkers - presentCount - halfDayCount);
  const attendanceRate = totalWorkers > 0 ? (presentCount / totalWorkers) * 100 : 0;

  // Format trend data for smooth line chart
  const lineChartData =
    trendData?.data?.map((m: any) => ({
      label: m.month ? m.month.slice(0, 3) : '',
      value: (m.billingPaise || 0) / 100, // in Rupees for display
    })) || [];

  const adminName = admin?.name || 'Administrator';
  const avatarInitials = adminName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Bottom padding so last card is completely above the floating bottom bar
  const bottomPadding = Math.max(insets.bottom, 12) + 96;

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <AppHeader
        greeting={`Good Morning, ${adminName}`}
        subtitle="Here's your workforce overview for today."
        showNotification
        notificationCount={pendingData?.data?.pendingBillings?.length || 0}
        onNotificationPress={() => router.push('/finance')}
        avatarText={avatarInitials}
        onAvatarPress={() => router.push('/reports')}
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* Compact Date Selector */}
        <DateSelector
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        {/* KPI Cards Grid */}
        <SectionHeader title="Workforce Overview" />
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <KPIStatCard
              label="Total Workers"
              rawText={`${totalWorkers}`}
              sublabel="Registered active staff"
              icon={<Users size={18} color={THEME.colors.primaryBlue} />}
              iconBgColor={THEME.colors.lightBlue}
              badgeText="Active"
              badgeVariant="info"
              onPress={() => router.push('/workers')}
            />
            <KPIStatCard
              label="Present Today"
              rawText={`${presentCount}`}
              sublabel={`${Math.round(attendanceRate)}% attendance rate`}
              icon={<UserCheck size={18} color={THEME.colors.success} />}
              iconBgColor={THEME.colors.successBg}
              badgeText={`${Math.round(attendanceRate)}%`}
              badgeVariant="success"
              onPress={() => router.push('/attendance')}
            />
          </View>

          <View style={styles.kpiRow}>
            <KPIStatCard
              label="Absent Today"
              rawText={`${absentCount}`}
              sublabel={halfDayCount > 0 ? `${halfDayCount} half day` : 'On leave today'}
              icon={<UserX size={18} color={THEME.colors.danger} />}
              iconBgColor={THEME.colors.dangerBg}
              badgeText={absentCount > 0 ? `${absentCount} Absent` : 'None'}
              badgeVariant={absentCount > 0 ? 'danger' : 'success'}
              onPress={() => router.push('/attendance')}
            />
            <KPIStatCard
              label="Today's Billing"
              value={summary.todayBillingPaise}
              sublabel="Earned from attendance"
              icon={<CalendarCheck size={18} color={THEME.colors.primaryNavy} />}
              iconBgColor={THEME.colors.softBlueSurface}
              badgeText="Today"
              badgeVariant="info"
              onPress={() => router.push('/attendance')}
            />
          </View>
        </View>

        {/* Attendance Analytics (Donut Progress Chart) */}
        <SectionHeader
          title="Attendance Breakdown"
          actionText="Mark Attendance →"
          onActionPress={() => router.push('/attendance/mark')}
        />
        <Card style={styles.donutCard}>
          <AttendanceDonutChart
            percentage={attendanceRate}
            presentCount={presentCount}
            halfDayCount={halfDayCount}
            absentCount={absentCount}
            subtitle="Today"
          />
        </Card>

        {/* Financial KPI Summary Cards */}
        <SectionHeader
          title="Financial Position"
          actionText="View Finance →"
          onActionPress={() => router.push('/finance')}
        />
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <KPIStatCard
              label="Company Receivables"
              value={financials.companyReceivablesPaise}
              sublabel="Pending from company"
              icon={<TrendingUp size={18} color={THEME.colors.warning} />}
              iconBgColor={THEME.colors.warningBg}
              badgeText="Receivable"
              badgeVariant="warning"
              onPress={() => router.push('/finance')}
            />
            <KPIStatCard
              label="Company Receipts"
              value={financials.companyReceiptsPaise}
              sublabel="Actual cash received"
              icon={<ArrowDownLeft size={18} color={THEME.colors.success} />}
              iconBgColor={THEME.colors.successBg}
              badgeText="Received"
              badgeVariant="success"
              onPress={() => router.push('/finance')}
            />
          </View>

          <View style={styles.kpiRow}>
            <KPIStatCard
              label="Outstanding Wages"
              value={financials.outstandingWorkerWagesPaise}
              sublabel="Remaining to pay"
              icon={<Clock size={18} color={THEME.colors.danger} />}
              iconBgColor={THEME.colors.dangerBg}
              badgeText="Payable"
              badgeVariant="danger"
              onPress={() => router.push('/workers')}
            />
            <KPIStatCard
              label="Business Expenses"
              value={financials.businessExpensesPaise}
              sublabel="Recorded operations"
              icon={<Receipt size={18} color={THEME.colors.warning} />}
              iconBgColor={THEME.colors.warningBg}
              badgeText="Expenses"
              badgeVariant="warning"
              onPress={() => router.push('/finance/expenses')}
            />
          </View>
        </View>

        {/* Profitability Highlight Card */}
        <Card style={styles.profitCard} variant="surface">
          <View style={styles.profitHeaderRow}>
            <View>
              <Text style={styles.profitOverheadLabel}>Net Operating Profit</Text>
              <Text
                style={[
                  styles.profitAmount,
                  {
                    color:
                      financials.netOperatingProfitPaise >= 0
                        ? THEME.colors.success
                        : THEME.colors.danger,
                  },
                ]}
              >
                {formatINR(financials.netOperatingProfitPaise)}
              </Text>
            </View>
            <View
              style={[
                styles.profitBadge,
                {
                  backgroundColor:
                    financials.netOperatingProfitPaise >= 0
                      ? THEME.colors.successBg
                      : THEME.colors.dangerBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.profitBadgeText,
                  {
                    color:
                      financials.netOperatingProfitPaise >= 0
                        ? THEME.colors.success
                        : THEME.colors.danger,
                  },
                ]}
              >
                {financials.netOperatingProfitPaise >= 0 ? '+ Accrual Profit' : 'Deficit'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.profitBreakdownRow}>
            <View style={styles.profitSubCol}>
              <Text style={styles.profitSubLabel}>Revenue Earned</Text>
              <Text style={styles.profitSubVal}>{formatINR(financials.revenueEarnedPaise)}</Text>
            </View>

            <View style={styles.profitSubCol}>
              <Text style={styles.profitSubLabel}>Wages Accrued</Text>
              <Text style={styles.profitSubVal}>{formatINR(financials.workerWagesAccruedPaise)}</Text>
            </View>

            <View style={styles.profitSubCol}>
              <Text style={styles.profitSubLabel}>Cash Position</Text>
              <Text
                style={[
                  styles.profitSubVal,
                  {
                    color:
                      financials.cashPositionPaise >= 0
                        ? THEME.colors.primaryBlue
                        : THEME.colors.danger,
                  },
                ]}
              >
                {formatINR(financials.cashPositionPaise)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Performance & Workforce Trend Chart */}
        {lineChartData.length > 0 && (
          <ChartCard
            title="Billing & Revenue Trend"
            subtitle="Historical monthly workforce earnings"
            badge="6 Months"
          >
            <SmoothLineTrendChart data={lineChartData} height={140} />
          </ChartCard>
        )}

        {/* Pending Billings Awaiting Finalization */}
        {pendingData?.data?.pendingBillings?.length > 0 && (
          <>
            <SectionHeader title="Pending Billings" />
            {pendingData.data.pendingBillings.map((b: any) => (
              <Card key={b._id} style={styles.pendingCard}>
                <View style={styles.pendingHeader}>
                  <View style={styles.pendingLeft}>
                    <FileText size={18} color={THEME.colors.primaryBlue} />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.pendingTitle}>{b.billingNumber}</Text>
                      <Text style={styles.pendingSubtitle}>
                        {b.periodStart} to {b.periodEnd}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.pendingAmount}>{formatINR(b.totalAmountPaise)}</Text>
                </View>

                <TouchableOpacity
                  style={styles.finalizeBtn}
                  activeOpacity={0.8}
                  onPress={() => router.push('/finance')}
                >
                  <Text style={styles.finalizeText}>Review & Finalize Bill</Text>
                  <ChevronRight size={14} color={THEME.colors.white} />
                </TouchableOpacity>
              </Card>
            ))}
          </>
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
  kpiGrid: {
    gap: 10,
    marginBottom: 4,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  donutCard: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  profitCard: {
    padding: 18,
    marginVertical: 8,
  },
  profitHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profitOverheadLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
    marginBottom: 4,
  },
  profitAmount: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  profitBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  profitBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#D8E5FB',
    marginVertical: 14,
  },
  profitBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  profitSubCol: {
    flex: 1,
  },
  profitSubLabel: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
  },
  profitSubVal: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 3,
  },
  pendingCard: {
    padding: 14,
    marginVertical: 4,
  },
  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  pendingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  pendingSubtitle: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  pendingAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginLeft: 8,
  },
  finalizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.colors.primaryBlue,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  finalizeText: {
    color: THEME.colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
});
