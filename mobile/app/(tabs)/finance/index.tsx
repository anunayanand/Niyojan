import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  Receipt,
  CheckCircle,
  AlertCircle,
  Clock,
  Wallet,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../../src/constants/theme';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Badge } from '../../../components/Badge';
import { Button } from '../../../components/Button';
import { LoadingState } from '../../../components/LoadingState';
import { apiRequest } from '../../../src/services/api';

type FinanceTab = 'overview' | 'billings' | 'receipts' | 'worker_ledger' | 'expenses';

export default function FinanceScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FinanceTab>('overview');

  const { data: finData, isLoading: finLoading, refetch: refetchFin, isRefetching } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => apiRequest('/dashboard/financials'),
  });

  const { data: billingData, refetch: refetchBillings } = useQuery({
    queryKey: ['billing-list'],
    queryFn: () => apiRequest('/billing'),
  });

  const { data: receiptData, refetch: refetchReceipts } = useQuery({
    queryKey: ['receipts-list'],
    queryFn: () => apiRequest('/company-payments'),
  });

  const { data: workerTxData, refetch: refetchWorkerTx } = useQuery({
    queryKey: ['worker-transactions-list'],
    queryFn: () => apiRequest('/worker-transactions'),
  });

  const { data: expenseData, refetch: refetchExpenses } = useQuery({
    queryKey: ['expenses-summary'],
    queryFn: () => apiRequest('/expenses/summary'),
  });

  const handleRefreshAll = () => {
    refetchFin();
    refetchBillings();
    refetchReceipts();
    refetchWorkerTx();
    refetchExpenses();
  };

  const fin = finData?.data || {
    revenueEarnedPaise: 0,
    companyReceiptsPaise: 0,
    companyReceivablesPaise: 0,
    workerWagesAccruedPaise: 0,
    workerPaymentsPaise: 0,
    outstandingWorkerWagesPaise: 0,
    advancesPaidPaise: 0,
    advanceBalancePaise: 0,
    businessExpensesPaise: 0,
    grossMarginPaise: 0,
    netOperatingProfitPaise: 0,
    cashPositionPaise: 0,
  };

  const billings: any[] = billingData?.data || [];
  const receipts: any[] = receiptData?.data || [];
  const workerTx: any[] = workerTxData?.data || [];
  const expenseSummary = expenseData?.data || { totalExpensesPaise: 0, categories: [] };

  return (
    <View style={styles.container}>
      <Header
        title="Finance"
        subtitle="Single-Company Ledger & Profitability"
        rightAction={
          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity
              style={styles.actionBtnHeader}
              onPress={() => router.push('/finance/record-receipt')}
            >
              <ArrowUpRight size={18} color={THEME.colors.primaryNavy} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtnHeader, { marginLeft: 8 }]}
              onPress={() => router.push('/finance/record-payment')}
            >
              <ArrowDownLeft size={18} color={THEME.colors.primaryNavy} />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Tabs Strip */}
      <View style={styles.tabsStrip}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'overview' && styles.tabItemActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>Overview</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'billings' && styles.tabItemActive]}
            onPress={() => setActiveTab('billings')}
          >
            <Text style={[styles.tabText, activeTab === 'billings' && styles.tabTextActive]}>Billings ({billings.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'receipts' && styles.tabItemActive]}
            onPress={() => setActiveTab('receipts')}
          >
            <Text style={[styles.tabText, activeTab === 'receipts' && styles.tabTextActive]}>Receipts ({receipts.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'worker_ledger' && styles.tabItemActive]}
            onPress={() => setActiveTab('worker_ledger')}
          >
            <Text style={[styles.tabText, activeTab === 'worker_ledger' && styles.tabTextActive]}>Worker Ledger</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'expenses' && styles.tabItemActive]}
            onPress={() => setActiveTab('expenses')}
          >
            <Text style={[styles.tabText, activeTab === 'expenses' && styles.tabTextActive]}>Expenses</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={handleRefreshAll} />}
      >
        {activeTab === 'overview' && (
          <>
            {/* Profitability Card */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Operating Profit (Accrual Basis)</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Company Revenue Earned</Text>
                <Text style={styles.metricVal}>{formatINR(fin.revenueEarnedPaise)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Worker Wages Accrued</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.error }]}>- {formatINR(fin.workerWagesAccruedPaise)}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.metricRow}>
                <Text style={[styles.metricLabel, { fontWeight: '700' }]}>Gross Margin</Text>
                <Text style={[styles.metricVal, { color: fin.grossMarginPaise >= 0 ? THEME.colors.success : THEME.colors.error }]}>
                  {formatINR(fin.grossMarginPaise)}
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Business Expenses Incurred</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.error }]}>- {formatINR(fin.businessExpensesPaise)}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.metricRow}>
                <Text style={[styles.metricLabel, { fontWeight: '700', fontSize: 15 }]}>Net Operating Profit</Text>
                <Text style={[styles.metricVal, { fontSize: 16, color: fin.netOperatingProfitPaise >= 0 ? THEME.colors.success : THEME.colors.error }]}>
                  {formatINR(fin.netOperatingProfitPaise)}
                </Text>
              </View>
            </Card>

            {/* Cash Position Card */}
            <Card style={[styles.card, { backgroundColor: THEME.colors.softBlueSurface, borderColor: '#D4E2FC' }]}>
              <Text style={styles.cardTitle}>Cash Movement (Cash Basis)</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Company Receipts (Cash in)</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.success }]}>+ {formatINR(fin.companyReceiptsPaise)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Worker Payments & Advances (Cash out)</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.error }]}>- {formatINR(fin.workerPaymentsPaise + fin.advancesPaidPaise)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Expenses Paid (Cash out)</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.error }]}>- {formatINR(fin.businessExpensesPaise)}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.metricRow}>
                <Text style={[styles.metricLabel, { fontWeight: '800', fontSize: 15 }]}>Net Cash Position</Text>
                <Text style={[styles.metricVal, { fontSize: 16, color: fin.cashPositionPaise >= 0 ? THEME.colors.primaryBlue : THEME.colors.error }]}>
                  {formatINR(fin.cashPositionPaise)}
                </Text>
              </View>
            </Card>

            {/* Working Capital Balances */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Outstanding Balances</Text>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Company Receivables (Owed to You)</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.warning }]}>{formatINR(fin.companyReceivablesPaise)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Worker Wages Remaining (Owed by You)</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.warning }]}>{formatINR(fin.outstandingWorkerWagesPaise)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Worker Advance Balance (Carried Forward)</Text>
                <Text style={styles.metricVal}>{formatINR(fin.advanceBalancePaise)}</Text>
              </View>
            </Card>
          </>
        )}

        {activeTab === 'billings' && (
          <View>
            <Button
              title="Generate New Billing Draft"
              onPress={() => router.push('/finance/billing-detail')}
              size="sm"
              icon={<Plus size={16} color={THEME.colors.white} />}
              style={{ marginBottom: 12 }}
            />
            {billings.map((b) => (
              <Card key={b._id} style={styles.listItem}>
                <View style={styles.listHeader}>
                  <Text style={styles.listTitle}>{b.billingNumber}</Text>
                  <Badge
                    label={b.status}
                    variant={
                      b.status === 'paid'
                        ? 'success'
                        : b.status === 'partially_paid'
                        ? 'warning'
                        : b.status === 'finalized'
                        ? 'info'
                        : 'neutral'
                    }
                    size="sm"
                  />
                </View>
                <Text style={styles.listSub}>Period: {b.periodStart} to {b.periodEnd}</Text>
                <View style={styles.billingAmountsRow}>
                  <View>
                    <Text style={styles.smallLabel}>Billed</Text>
                    <Text style={styles.amountBold}>{formatINR(b.totalAmountPaise)}</Text>
                  </View>
                  <View>
                    <Text style={styles.smallLabel}>Received</Text>
                    <Text style={[styles.amountBold, { color: THEME.colors.success }]}>{formatINR(b.totalReceivedPaise)}</Text>
                  </View>
                  <View>
                    <Text style={styles.smallLabel}>Outstanding</Text>
                    <Text style={[styles.amountBold, { color: THEME.colors.error }]}>{formatINR(b.outstandingPaise)}</Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}

        {activeTab === 'receipts' && (
          <View>
            <Button
              title="Record Company Receipt"
              onPress={() => router.push('/finance/record-receipt')}
              size="sm"
              icon={<ArrowUpRight size={16} color={THEME.colors.white} />}
              style={{ marginBottom: 12 }}
            />
            {receipts.map((r) => (
              <Card key={r._id} style={styles.listItem}>
                <View style={styles.listHeader}>
                  <Text style={styles.listTitle}>{formatINR(r.amountPaise)}</Text>
                  <Badge label={r.paymentMethod} variant="info" size="sm" />
                </View>
                <Text style={styles.listSub}>Date: {r.paymentDate?.split('T')[0]}</Text>
                {r.transactionReference ? (
                  <Text style={styles.refText}>Ref/UTR: {r.transactionReference}</Text>
                ) : null}
                {r.allocations && r.allocations.length > 0 ? (
                  <Text style={styles.allocText}>Allocated to {r.allocations.length} billing periods</Text>
                ) : (
                  <Text style={[styles.allocText, { color: THEME.colors.warning }]}>Unallocated Receipt</Text>
                )}
              </Card>
            ))}
          </View>
        )}

        {activeTab === 'worker_ledger' && (
          <View>
            <Button
              title="Pay Worker / Advance"
              onPress={() => router.push('/finance/record-payment')}
              size="sm"
              icon={<ArrowDownLeft size={16} color={THEME.colors.white} />}
              style={{ marginBottom: 12 }}
            />
            {workerTx.map((tx) => {
              const workerName = typeof tx.workerId === 'object' ? tx.workerId?.name : 'Worker';
              return (
                <Card key={tx._id} style={styles.listItem}>
                  <View style={styles.listHeader}>
                    <Text style={styles.listTitle}>{workerName}</Text>
                    <Text style={[styles.amountBold, { color: tx.type === 'advance' ? THEME.colors.warning : THEME.colors.primaryNavy }]}>
                      {formatINR(tx.amountPaise)}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                    <Badge
                      label={tx.type.replace('_', ' ')}
                      variant={tx.type === 'advance' ? 'warning' : 'success'}
                      size="sm"
                    />
                    <Text style={[styles.listSub, { marginLeft: 8 }]}>{tx.paymentMethod} • {tx.paymentDate?.split('T')[0]}</Text>
                  </View>
                  {tx.transactionReference ? (
                    <Text style={styles.refText}>Ref: {tx.transactionReference}</Text>
                  ) : null}
                </Card>
              );
            })}
          </View>
        )}

        {activeTab === 'expenses' && (
          <View>
            <Button
              title="Add Business Expense"
              onPress={() => router.push('/finance/add-expense')}
              size="sm"
              icon={<Plus size={16} color={THEME.colors.white} />}
              style={{ marginBottom: 12 }}
            />
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Total Expenses: {formatINR(expenseSummary.totalExpensesPaise)}</Text>
              {expenseSummary.categories?.map((cat: any) => (
                <View key={cat.categoryId} style={styles.metricRow}>
                  <Text style={styles.metricLabel}>{cat.name} ({cat.count})</Text>
                  <Text style={styles.metricVal}>{formatINR(cat.amountPaise)}</Text>
                </View>
              ))}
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
  actionBtnHeader: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsStrip: {
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  tabsContainer: {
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
    marginBottom: 12,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  listSub: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  billingAmountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: THEME.colors.mainBackground,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  smallLabel: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
  },
  amountBold: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 2,
  },
  refText: {
    fontSize: 11,
    color: THEME.colors.primaryBlue,
    marginTop: 4,
  },
  allocText: {
    fontSize: 11,
    color: THEME.colors.success,
    marginTop: 4,
    fontWeight: '500',
  },
});
