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
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  Receipt,
  TrendingUp,
  Clock,
  Wallet,
  IndianRupee,
  ChevronRight,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../../src/constants/theme';
import { AppHeader } from '../../../components/AppHeader';
import { Card } from '../../../components/Card';
import { KPIStatCard } from '../../../components/KPIStatCard';
import { StatusBadge } from '../../../components/StatusBadge';
import { TransactionCard } from '../../../components/TransactionCard';
import { SectionHeader } from '../../../components/SectionHeader';
import { LoadingState } from '../../../components/LoadingState';
import { EmptyState } from '../../../components/EmptyState';
import { apiRequest } from '../../../src/services/api';
import {
  generateCompanyBillingStatementHtml,
  generateCompanyPaymentReceiptHtml,
  generateWorkerPaymentReceiptHtml,
  exportOrSharePdf,
} from '../../../src/services/pdf';

type FinanceTab = 'overview' | 'billings' | 'receipts' | 'worker_ledger' | 'expenses';

export default function FinanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
    companyCommissionPaise: 0,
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

  const handleExportBillPdf = async (b: any) => {
    try {
      const res = await apiRequest<{ data: any }>(`/billing/${b._id}`);
      const bill = res?.data || b;
      const html = generateCompanyBillingStatementHtml({
        billingNumber: bill.billingNumber,
        periodStart: bill.periodStart,
        periodEnd: bill.periodEnd,
        status: bill.status,
        totalAmountPaise: bill.totalAmountPaise,
        totalReceivedPaise: bill.totalReceivedPaise || 0,
        outstandingPaise: bill.outstandingPaise || bill.outstandingAmountPaise || 0,
        items: bill.items || [],
        notes: bill.notes,
      });
      const fileName = `Niyojan_Company_Billing_${bill.billingNumber}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: `Share Billing Statement - ${bill.billingNumber}`,
      });
    } catch (err: any) {
      console.log('PDF export error:', err);
    }
  };

  const handleExportReceiptPdf = async (r: any) => {
    try {
      const html = generateCompanyPaymentReceiptHtml({
        receiptNumber: r.receiptNumber || `RCP-${r._id.slice(-6).toUpperCase()}`,
        paymentDate: r.paymentDate,
        amountPaise: r.amountPaise,
        paymentMethod: r.paymentMethod,
        transactionReference: r.transactionReference || r.referenceNumber,
        notes: r.notes,
      });
      const fileName = `Niyojan_Company_Receipt_${r._id.slice(-6).toUpperCase()}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Payment Receipt',
      });
    } catch (err: any) {
      console.log('Receipt export error:', err);
    }
  };

  const handleExportWorkerTxPdf = async (tx: any) => {
    try {
      const workerName = typeof tx.workerId === 'object' ? tx.workerId?.name : 'Worker';
      const workerCode = typeof tx.workerId === 'object' ? tx.workerId?.workerCode : 'W';
      const html = generateWorkerPaymentReceiptHtml({
        receiptNumber: `PAY-${tx._id.slice(-6).toUpperCase()}`,
        paymentDate: tx.paymentDate || tx.date,
        worker: {
          workerCode,
          name: workerName,
        },
        transaction: {
          amountPaise: tx.amountPaise,
          type: tx.type,
          paymentMethod: tx.paymentMethod,
          transactionReference: tx.transactionReference,
          notes: tx.notes,
        },
      });
      const fileName = `Niyojan_Worker_Receipt_${workerCode}_${tx._id.slice(-6).toUpperCase()}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: `Share Payment Receipt - ${workerName}`,
      });
    } catch (err: any) {
      console.log('Worker receipt error:', err);
    }
  };

  const billings: any[] = billingData?.data || [];
  const receipts: any[] = receiptData?.data || [];
  const workerTx: any[] = workerTxData?.data || [];
  const expenseSummary = expenseData?.data || { totalExpensesPaise: 0, categories: [] };

  const tabs: { id: FinanceTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'billings', label: 'Company Bills' },
    { id: 'receipts', label: 'Money In' },
    { id: 'worker_ledger', label: 'Worker Payouts' },
    { id: 'expenses', label: 'Expenses' },
  ];

  const bottomPadding = Math.max(insets.bottom, 14) + 132;

  return (
    <View style={styles.container}>
      {/* Top Safe Area Header */}
      <AppHeader
        title="Finance"
        subtitle="Revenue, Cashflow & Profitability"
        rightAction={
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/finance/record-receipt')}
            activeOpacity={0.8}
          >
            <Plus size={15} color={THEME.colors.white} strokeWidth={2.5} />
            <Text style={styles.headerBtnText}>Payment In</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.tabBarWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScrollContent}
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabChip, isSelected && styles.tabChipActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabChipText, isSelected && styles.tabChipTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={handleRefreshAll} />}
      >
        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <View style={styles.tabBlock}>
            {/* Net Operating Profit Card */}
            <Card style={styles.profitCard} variant="surface">
              <View style={styles.profitHeaderRow}>
                <View>
                  <Text style={styles.profitOverheadLabel}>Net Profit</Text>
                  <Text
                    style={[
                      styles.profitAmount,
                      {
                        color:
                          fin.netOperatingProfitPaise >= 0
                            ? THEME.colors.success
                            : THEME.colors.danger,
                      },
                    ]}
                  >
                    {formatINR(fin.netOperatingProfitPaise)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.profitBadge,
                    {
                      backgroundColor:
                        fin.netOperatingProfitPaise >= 0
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
                          fin.netOperatingProfitPaise >= 0
                            ? THEME.colors.success
                            : THEME.colors.danger,
                      },
                    ]}
                  >
                    {fin.netOperatingProfitPaise >= 0 ? '+ Accrual Profit' : 'Deficit'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.profitBreakdownRow}>
                <View style={styles.profitSubCol}>
                  <Text style={styles.profitSubLabel}>Total Billed</Text>
                  <Text style={styles.profitSubVal}>{formatINR(fin.revenueEarnedPaise)}</Text>
                </View>

                <View style={styles.profitSubCol}>
                  <Text style={styles.profitSubLabel}>Wages Earned</Text>
                  <Text style={styles.profitSubVal}>{formatINR(fin.workerWagesAccruedPaise)}</Text>
                </View>

                <View style={styles.profitSubCol}>
                  <Text style={styles.profitSubLabel}>Expenses Paid</Text>
                  <Text style={styles.profitSubVal}>{formatINR(fin.businessExpensesPaise)}</Text>
                </View>
              </View>
            </Card>

            {/* Cash Position Card */}
            <Card style={styles.cashCard}>
              <View style={styles.cashRow}>
                <View>
                  <Text style={styles.cashLabel}>Net Cash in Hand</Text>
                  <Text
                    style={[
                      styles.cashAmount,
                      {
                        color:
                          fin.cashPositionPaise >= 0
                            ? THEME.colors.primaryBlue
                            : THEME.colors.danger,
                      },
                    ]}
                  >
                    {formatINR(fin.cashPositionPaise)}
                  </Text>
                </View>
                <View style={styles.cashIconWrap}>
                  <Wallet size={22} color={THEME.colors.primaryBlue} />
                </View>
              </View>
              <Text style={styles.cashNote}>
                Company Payments In ({formatINR(fin.companyReceiptsPaise)}) − Paid to Workers (
                {formatINR(fin.workerPaymentsPaise + fin.advancesPaidPaise)}) − Expenses (
                {formatINR(fin.businessExpensesPaise)})
                {(fin.companyCommissionPaise || 0) > 0
                  ? ` • Commission Deducted: ${formatINR(fin.companyCommissionPaise)}`
                  : ''}
              </Text>
            </Card>

            {/* Company Financials KPI Grid */}
            <SectionHeader title="Company Bills & Payments Due" />
            <View style={styles.kpiRow}>
              <KPIStatCard
                label="Total Billed"
                value={fin.revenueEarnedPaise}
                sublabel="Finalized company bills"
                icon={<TrendingUp size={16} color={THEME.colors.primaryNavy} />}
                iconBgColor={THEME.colors.lightBlue}
                onPress={() => setActiveTab('billings')}
              />
              <KPIStatCard
                label="Pending from Company"
                value={fin.companyReceivablesPaise}
                sublabel="Money owed by client"
                icon={<Clock size={16} color={THEME.colors.warning} />}
                iconBgColor={THEME.colors.warningBg}
                badgeText={fin.companyReceivablesPaise > 0 ? 'Pending' : 'Clear'}
                badgeVariant={fin.companyReceivablesPaise > 0 ? 'warning' : 'success'}
                onPress={() => setActiveTab('billings')}
              />
            </View>

            {/* Worker Wages & Payouts KPI Grid */}
            <SectionHeader title="Worker Wages & Pending Payouts" />
            <View style={styles.kpiRow}>
              <KPIStatCard
                label="Pending Wages to Pay"
                value={fin.outstandingWorkerWagesPaise}
                sublabel="Remaining to pay staff"
                icon={<Clock size={16} color={THEME.colors.danger} />}
                iconBgColor={THEME.colors.dangerBg}
                badgeText={fin.outstandingWorkerWagesPaise > 0 ? 'Due' : 'Settled'}
                badgeVariant={fin.outstandingWorkerWagesPaise > 0 ? 'danger' : 'success'}
                onPress={() => setActiveTab('worker_ledger')}
              />
              <KPIStatCard
                label="Advances Given"
                value={fin.advancesPaidPaise}
                sublabel={`Advance balance: ${formatINR(fin.advanceBalancePaise)}`}
                icon={<ArrowDownLeft size={16} color={THEME.colors.primaryBlue} />}
                iconBgColor={THEME.colors.softBlueSurface}
                onPress={() => setActiveTab('worker_ledger')}
              />
            </View>
          </View>
        )}

        {/* ==================== TAB 2: COMPANY BILLING ==================== */}
        {activeTab === 'billings' && (
          <View style={styles.tabBlock}>
            <View style={styles.subHeaderActionRow}>
              <Text style={styles.listSectionTitle}>Company Billing Invoices ({billings.length})</Text>
              <TouchableOpacity
                style={styles.pillActionBtn}
                onPress={() => router.push('/finance/billing-detail')}
              >
                <Plus size={13} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
                <Text style={styles.pillActionText}>New Bill</Text>
              </TouchableOpacity>
            </View>

            {billings.length > 0 ? (
              billings.map((b) => (
                <TouchableOpacity
                  key={b._id}
                  activeOpacity={0.8}
                  onPress={() => router.push(`/finance/billing-detail?id=${b._id}`)}
                >
                  <Card style={styles.invoiceCard}>
                    <View style={styles.invoiceTopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.invoiceNum}>{b.billingNumber}</Text>
                        <Text style={styles.invoiceDates}>
                          {b.periodStart} to {b.periodEnd}
                        </Text>
                      </View>
                      <StatusBadge status={b.status} size="sm" />
                    </View>

                    <View style={styles.invoiceDivider} />

                    <View style={styles.invoiceBottomRow}>
                      <View>
                        <Text style={styles.invoiceAmountLabel}>Total Invoiced</Text>
                        <Text style={styles.invoiceTotal}>{formatINR(b.totalAmountPaise)}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.invoiceAmountLabel}>Outstanding</Text>
                        <Text
                          style={[
                            styles.invoiceDue,
                            {
                              color:
                                (b.outstandingAmountPaise || 0) > 0
                                ? THEME.colors.danger
                                : THEME.colors.success,
                            },
                          ]}
                        >
                          {formatINR(b.outstandingAmountPaise || 0)}
                        </Text>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              ))
            ) : (
              <EmptyState
                title="No Billing Invoices"
                message="Generate your first company billing period from marked attendance."
                actionLabel="Generate Bill"
                onAction={() => router.push('/finance/billing-detail')}
              />
            )}
          </View>
        )}

        {/* ==================== TAB 3: COMPANY PAYMENTS IN ==================== */}
        {activeTab === 'receipts' && (
          <View style={styles.tabBlock}>
            <View style={styles.subHeaderActionRow}>
              <Text style={styles.listSectionTitle}>Company Payments In ({receipts.length})</Text>
              <TouchableOpacity
                style={styles.pillActionBtn}
                onPress={() => router.push('/finance/record-receipt')}
              >
                <Plus size={13} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
                <Text style={styles.pillActionText}>+ Payment In</Text>
              </TouchableOpacity>
            </View>

            {receipts.length > 0 ? (
              receipts.map((r) => {
                const commText =
                  (r.commissionAmountPaise || 0) > 0
                    ? `Commission ${r.commissionPercent || 0}% (-${formatINR(r.commissionAmountPaise)})`
                    : '';
                const refText = r.transactionReference || r.referenceNumber
                  ? `Ref: ${r.transactionReference || r.referenceNumber}`
                  : 'Tap for PDF Receipt';
                const subtitle = commText ? `${commText} • ${refText}` : refText;
                return (
                  <TransactionCard
                    key={r._id}
                    type="company_receipt"
                    title={r.notes || 'Company Payment Received'}
                    subtitle={subtitle}
                    date={r.paymentDate}
                    amountPaise={r.amountPaise}
                    paymentMethod={r.paymentMethod}
                    status="Received"
                    onPress={() => handleExportReceiptPdf(r)}
                  />
                );
              })
            ) : (
              <EmptyState
                title="No Company Payments Recorded"
                message="Record payments received from company via bank transfer, RTGS, UPI, or cash."
                actionLabel="Receive Payment"
                onAction={() => router.push('/finance/record-receipt')}
              />
            )}
          </View>
        )}

        {/* ==================== TAB 4: WORKER LEDGER ==================== */}
        {activeTab === 'worker_ledger' && (
          <View style={styles.tabBlock}>
            <View style={styles.subHeaderActionRow}>
              <Text style={styles.listSectionTitle}>Worker Payouts & Advances ({workerTx.length})</Text>
              <TouchableOpacity
                style={styles.pillActionBtn}
                onPress={() => router.push('/finance/record-payment')}
              >
                <Plus size={13} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
                <Text style={styles.pillActionText}>Pay Worker</Text>
              </TouchableOpacity>
            </View>

            {workerTx.length > 0 ? (
              workerTx.map((tx) => {
                const workerName =
                  typeof tx.workerId === 'object' ? tx.workerId?.name : 'Worker';

                return (
                  <TransactionCard
                    key={tx._id}
                    type={tx.type}
                    title={`${workerName} (${tx.type === 'advance' ? 'Advance' : 'Wage Payout'})`}
                    subtitle={tx.notes ? `${tx.notes} • Tap for PDF Receipt` : 'Tap to Download Payment Receipt'}
                    date={tx.date}
                    amountPaise={tx.amountPaise}
                    paymentMethod={tx.paymentMethod}
                    status={tx.isReversed ? 'Reversed' : 'Completed'}
                    onPress={() => handleExportWorkerTxPdf(tx)}
                  />
                );
              })
            ) : (
              <EmptyState
                title="No Payouts Recorded"
                message="Record salary payments or disburse advances to active workers."
                actionLabel="Pay Worker"
                onAction={() => router.push('/finance/record-payment')}
              />
            )}
          </View>
        )}

        {/* ==================== TAB 5: EXPENSES ==================== */}
        {activeTab === 'expenses' && (
          <View style={styles.tabBlock}>
            <View style={styles.subHeaderActionRow}>
              <Text style={styles.listSectionTitle}>Operational Expenses</Text>
              <TouchableOpacity
                style={styles.pillActionBtn}
                onPress={() => router.push('/finance/add-expense')}
              >
                <Plus size={13} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
                <Text style={styles.pillActionText}>Add Expense</Text>
              </TouchableOpacity>
            </View>

            {/* Total Expense Card */}
            <Card style={styles.cashCard}>
              <View style={styles.cashRow}>
                <View>
                  <Text style={styles.cashLabel}>Total Recorded Expenses</Text>
                  <Text style={[styles.cashAmount, { color: THEME.colors.danger }]}>
                    {formatINR(expenseSummary.totalExpensesPaise)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.viewAllExpensesBtn}
                  onPress={() => router.push('/finance/expenses')}
                >
                  <Text style={styles.viewAllExpensesText}>Manage Categories →</Text>
                </TouchableOpacity>
              </View>
            </Card>

            <SectionHeader title="Category Breakdown" />
            {expenseSummary.categories?.length > 0 ? (
              expenseSummary.categories.map((cat: any, idx: number) => (
                <Card key={idx} style={styles.categoryCard}>
                  <View style={styles.categoryRow}>
                    <View style={styles.categoryIconWrap}>
                      <Receipt size={16} color={THEME.colors.warning} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.categoryName}>{cat.name}</Text>
                      <Text style={styles.categorySub}>{cat.count} recorded</Text>
                    </View>
                    <Text style={styles.categoryAmount}>{formatINR(cat.totalPaise)}</Text>
                  </View>
                </Card>
              ))
            ) : (
              <EmptyState
                title="No Business Expenses"
                message="Record fuel, material, and site management expenses."
                actionLabel="Add Expense"
                onAction={() => router.push('/finance/add-expense')}
              />
            )}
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
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.primaryBlue,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 4,
    ...THEME.shadows.subtle,
  },
  headerBtnText: {
    color: THEME.colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  tabBarWrapper: {
    paddingHorizontal: THEME.spacing.screenPadding,
    marginBottom: 8,
  },
  tabScrollContent: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  tabChip: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    ...THEME.shadows.subtle,
  },
  tabChipActive: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
  },
  tabChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  tabChipTextActive: {
    color: THEME.colors.white,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: THEME.spacing.screenPadding,
    paddingTop: 4,
  },
  tabBlock: {
    gap: 6,
  },
  profitCard: {
    padding: 18,
    marginVertical: 4,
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
  cashCard: {
    padding: 16,
    marginVertical: 4,
  },
  cashRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cashLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  cashAmount: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  cashIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashNote: {
    fontSize: 10,
    color: THEME.colors.secondaryText,
    lineHeight: 14,
    marginTop: 4,
  },
  viewAllExpensesBtn: {
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewAllExpensesText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  subHeaderActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  listSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  pillActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  pillActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  invoiceCard: {
    padding: 14,
    marginVertical: 4,
  },
  invoiceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  invoiceNum: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  invoiceDates: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  invoiceDivider: {
    height: 1,
    backgroundColor: THEME.colors.border,
    marginVertical: 10,
  },
  invoiceBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  invoiceAmountLabel: {
    fontSize: 10,
    color: THEME.colors.secondaryText,
  },
  invoiceTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginTop: 2,
  },
  invoiceDue: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  categoryCard: {
    padding: 12,
    marginVertical: 3,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: THEME.colors.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  categorySub: {
    fontSize: 10,
    color: THEME.colors.secondaryText,
    marginTop: 1,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
});
