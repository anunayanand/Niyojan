import React from 'react';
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
import {
  Users,
  CalendarCheck,
  IndianRupee,
  Receipt,
  PlusCircle,
  Settings,
  TrendingUp,
  AlertCircle,
  FileText,
  Wallet,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Card } from '../../components/Card';
import { StatCard } from '../../components/StatCard';
import { LoadingState } from '../../components/LoadingState';
import { ErrorState } from '../../components/ErrorState';
import { apiRequest } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';

export default function DashboardScreen() {
  const router = useRouter();
  const { admin } = useAuthStore();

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
    return <LoadingState message="Loading dashboard..." />;
  }

  if (error || !data?.success) {
    return <ErrorState message="Could not load dashboard data" onRetry={refetch} />;
  }

  const summary = data.data;
  const financials = summary.financials;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome Back,</Text>
          <Text style={styles.adminName}>{admin?.name || 'Administrator'}</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => router.push('/settings')}
        >
          <Settings size={22} color={THEME.colors.primaryNavy} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        {/* Quick Actions Panel */}
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.actionsScroll}
        >
          <TouchableOpacity
            style={styles.actionChip}
            onPress={() => router.push('/workers/add')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#E0F2FE' }]}>
              <Users size={18} color="#0284C7" />
            </View>
            <Text style={styles.actionText}>Add Worker</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionChip}
            onPress={() => router.push('/attendance/mark')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#DCFCE7' }]}>
              <CalendarCheck size={18} color="#16A34A" />
            </View>
            <Text style={styles.actionText}>Mark Attendance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionChip}
            onPress={() => router.push('/finance/record-payment')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FEF3C7' }]}>
              <ArrowDownLeft size={18} color="#D97706" />
            </View>
            <Text style={styles.actionText}>Pay Worker</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionChip}
            onPress={() => router.push('/finance/record-receipt')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#F3E8FF' }]}>
              <ArrowUpRight size={18} color="#9333EA" />
            </View>
            <Text style={styles.actionText}>Record Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionChip}
            onPress={() => router.push('/finance/add-expense')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FEE2E2' }]}>
              <Receipt size={18} color="#DC2626" />
            </View>
            <Text style={styles.actionText}>Add Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionChip}
            onPress={() => router.push('/finance/billing-detail')}
          >
            <View style={[styles.actionIcon, { backgroundColor: THEME.colors.softBlueSurface }]}>
              <FileText size={18} color={THEME.colors.primaryNavy} />
            </View>
            <Text style={styles.actionText}>Generate Bill</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Primary Operational & Financial KPI Cards */}
        <Text style={styles.sectionHeader}>Today's Snapshot</Text>
        <View style={styles.kpiRow}>
          <View style={styles.kpiCol}>
            <StatCard
              title="Active Workers"
              rawText={`${summary.totalActiveWorkers}`}
              subtitle={`${summary.workersPresentToday} present today`}
              icon={<Users size={16} color={THEME.colors.primaryBlue} />}
              variant="primary"
              onPress={() => router.push('/workers')}
            />
          </View>
          <View style={styles.kpiCol}>
            <StatCard
              title="Today's Billing"
              value={summary.todayBillingPaise}
              subtitle="From today's attendance"
              icon={<CalendarCheck size={16} color={THEME.colors.success} />}
              variant="success"
              onPress={() => router.push('/attendance')}
            />
          </View>
        </View>

        {/* Company Financial Metrics */}
        <Text style={styles.sectionHeader}>Company Financials</Text>
        <View style={styles.kpiRow}>
          <View style={styles.kpiCol}>
            <StatCard
              title="Revenue Earned"
              value={financials.revenueEarnedPaise}
              subtitle="Finalized billing"
              icon={<TrendingUp size={16} color={THEME.colors.primaryNavy} />}
              variant="primary"
            />
          </View>
          <View style={styles.kpiCol}>
            <StatCard
              title="Company Receivables"
              value={financials.companyReceivablesPaise}
              subtitle="Pending from company"
              icon={<AlertCircle size={16} color={THEME.colors.warning} />}
              variant="warning"
              onPress={() => router.push('/finance')}
            />
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCol}>
            <StatCard
              title="Company Receipts"
              value={financials.companyReceiptsPaise}
              subtitle="Actual cash received"
              icon={<ArrowUpRight size={16} color={THEME.colors.success} />}
              variant="success"
              onPress={() => router.push('/finance')}
            />
          </View>
          <View style={styles.kpiCol}>
            <StatCard
              title="Business Expenses"
              value={financials.businessExpensesPaise}
              subtitle="Recorded expenses"
              icon={<Receipt size={16} color={THEME.colors.error} />}
              variant="error"
              onPress={() => router.push('/finance/expenses')}
            />
          </View>
        </View>

        {/* Worker Financial Metrics */}
        <Text style={styles.sectionHeader}>Worker Payables</Text>
        <View style={styles.kpiRow}>
          <View style={styles.kpiCol}>
            <StatCard
              title="Wages Accrued"
              value={financials.workerWagesAccruedPaise}
              subtitle="Earned by workers"
              icon={<IndianRupee size={16} color={THEME.colors.primaryBlue} />}
              variant="neutral"
            />
          </View>
          <View style={styles.kpiCol}>
            <StatCard
              title="Outstanding Wages"
              value={financials.outstandingWorkerWagesPaise}
              subtitle="Remaining to pay"
              icon={<Clock size={16} color={THEME.colors.warning} />}
              variant="warning"
              onPress={() => router.push('/workers')}
            />
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCol}>
            <StatCard
              title="Advances Disbursed"
              value={financials.advancesPaidPaise}
              subtitle={`Balance: ${formatINR(financials.advanceBalancePaise)}`}
              icon={<ArrowDownLeft size={16} color={THEME.colors.primaryNavy} />}
              variant="neutral"
            />
          </View>
          <View style={styles.kpiCol}>
            <StatCard
              title="Salary Paid"
              value={financials.workerPaymentsPaise}
              subtitle="Excluding advances"
              icon={<Wallet size={16} color={THEME.colors.success} />}
              variant="success"
            />
          </View>
        </View>

        {/* Profitability & Cash Position */}
        <Text style={styles.sectionHeader}>Profitability & Cash Position</Text>
        <Card style={styles.profitCard}>
          <View style={styles.profitRow}>
            <Text style={styles.profitLabel}>Gross Margin (Revenue - Wages)</Text>
            <Text style={[styles.profitVal, { color: financials.grossMarginPaise >= 0 ? THEME.colors.success : THEME.colors.error }]}>
              {formatINR(financials.grossMarginPaise)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.profitRow}>
            <Text style={styles.profitLabel}>Net Operating Profit (Margin - Expenses)</Text>
            <Text style={[styles.profitVal, { color: financials.netOperatingProfitPaise >= 0 ? THEME.colors.success : THEME.colors.error }]}>
              {formatINR(financials.netOperatingProfitPaise)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.profitRow}>
            <Text style={styles.profitLabel}>Cash Position (Receipts - Disbursed - Expenses)</Text>
            <Text style={[styles.profitVal, { color: financials.cashPositionPaise >= 0 ? THEME.colors.primaryBlue : THEME.colors.error }]}>
              {formatINR(financials.cashPositionPaise)}
            </Text>
          </View>
        </Card>

        {/* 6-Month Profit & Cashflow Trend */}
        {trendData?.data && trendData.data.length > 0 && (
          <>
            <Text style={styles.sectionHeader}>6-Month Financial Trend</Text>
            <Card style={styles.trendCard}>
              {trendData.data.map((m: any, idx: number) => (
                <View key={idx} style={styles.trendRow}>
                  <Text style={styles.trendMonth}>{m.month}</Text>
                  <View style={styles.trendBarContainer}>
                    <Text style={styles.trendBarLabel}>Billed: {formatINR(m.billingPaise)}</Text>
                    <Text style={[styles.trendProfitLabel, { color: m.netProfitPaise >= 0 ? THEME.colors.success : THEME.colors.error }]}>
                      Net: {formatINR(m.netProfitPaise)}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>
          </>
        )}

        {/* Recent Pending Actions */}
        {pendingData?.data?.pendingBillings?.length > 0 && (
          <>
            <Text style={styles.sectionHeader}>Draft Billings Awaiting Finalization</Text>
            {pendingData.data.pendingBillings.map((b: any) => (
              <Card key={b._id} style={styles.pendingCard}>
                <View style={styles.pendingHeader}>
                  <Text style={styles.pendingTitle}>{b.billingNumber}</Text>
                  <Text style={styles.pendingAmount}>{formatINR(b.totalAmountPaise)}</Text>
                </View>
                <Text style={styles.pendingSubtitle}>
                  Period: {b.periodStart} to {b.periodEnd}
                </Text>
                <TouchableOpacity
                  style={styles.finalizeBtn}
                  onPress={() => router.push('/finance')}
                >
                  <Text style={styles.finalizeText}>Review & Finalize</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  greeting: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
  },
  adminName: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 18,
    marginBottom: 10,
  },
  actionsScroll: {
    paddingVertical: 4,
  },
  actionChip: {
    backgroundColor: THEME.colors.white,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: 'center',
    minWidth: 90,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.colors.primaryText,
  },
  kpiRow: {
    flexDirection: 'row',
    marginHorizontal: -4,
  },
  kpiCol: {
    flex: 1,
    paddingHorizontal: 4,
  },
  profitCard: {
    padding: 16,
    backgroundColor: THEME.colors.white,
  },
  profitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  profitLabel: {
    fontSize: 13,
    color: THEME.colors.primaryText,
    flex: 1,
    fontWeight: '500',
  },
  profitVal: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.border,
    marginVertical: 4,
  },
  trendCard: {
    padding: 16,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  trendMonth: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
    width: 80,
  },
  trendBarContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginLeft: 12,
  },
  trendBarLabel: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
  },
  trendProfitLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  pendingCard: {
    padding: 14,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.warning,
  },
  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  pendingAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.warning,
  },
  pendingSubtitle: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 4,
  },
  finalizeBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: THEME.colors.softBlueSurface,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  finalizeText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.colors.primaryBlue,
  },
});
