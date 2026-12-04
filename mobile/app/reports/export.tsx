import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {
  FileSpreadsheet,
  FileText,
  Download,
  TrendingUp,
  CalendarCheck,
  Receipt,
  Building2,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { apiRequest, getActiveApiBaseUrl, getStoredAccessToken } from '../../src/services/api';
import {
  generateCompleteFinancialSummaryHtml,
  generateProfitLossStatementHtml,
  generateAttendanceReportHtml,
  generateExpenseReportHtml,
  exportOrSharePdf,
} from '../../src/services/pdf';

export default function ExportScreen() {
  const [exportingExcel, setExportingExcel] = useState(false);
  const [activeExport, setActiveExport] = useState<string | null>(null);

  // Excel 10-sheet download
  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      const [baseUrl, token] = await Promise.all([
        getActiveApiBaseUrl(),
        getStoredAccessToken(),
      ]);
      const downloadUrl = `${baseUrl}/exports/excel`;
      const fileUri = `${FileSystem.cacheDirectory}Niyojan_Complete_Report_${Date.now()}.xlsx`;

      const downloadRes = await FileSystem.downloadAsync(downloadUrl, fileUri, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (downloadRes.status !== 200) {
        throw new Error(`Export failed with status ${downloadRes.status}`);
      }
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadRes.uri, {
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          dialogTitle: 'Share Niyojan Excel Backup',
        });
      } else {
        Alert.alert('Download Complete', `File saved to ${downloadRes.uri}`);
      }
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export Excel file');
    } finally {
      setExportingExcel(false);
    }
  };

  // Complete Financial Summary PDF
  const handleExportConsolidatedPdf = async () => {
    setActiveExport('summary');
    try {
      const [finRes, workersRes, attRes] = await Promise.all([
        apiRequest<{ data: { financials: any } }>('/reports/financial-summary'),
        apiRequest<{ data: any[] }>('/workers?limit=100'),
        apiRequest<{ data: any }>('/reports/attendance'),
      ]);

      const fin = finRes?.data?.financials || {};
      const workers = workersRes?.data || [];
      const att = attRes?.data || {};

      const html = generateCompleteFinancialSummaryHtml({
        financials: {
          revenueEarnedPaise: fin.revenueEarnedPaise || 0,
          companyReceiptsPaise: fin.companyReceiptsPaise || 0,
          companyReceivablesPaise: fin.companyReceivablesPaise || 0,
          workerWagesAccruedPaise: fin.workerWagesAccruedPaise || 0,
          workerPaymentsPaise: fin.workerPaymentsPaise || 0,
          advancesPaidPaise: fin.advancesPaidPaise || 0,
          outstandingWorkerWagesPaise: fin.outstandingWorkerWagesPaise || 0,
          businessExpensesPaise: fin.businessExpensesPaise || 0,
          grossMarginPaise: fin.grossMarginPaise || 0,
          netOperatingProfitPaise: fin.netOperatingProfitPaise || 0,
          cashPositionPaise: fin.cashPositionPaise || 0,
        },
        workforce: {
          totalEnrolled: workers.length,
          activeCount: workers.filter((w: any) => w.isActive).length,
        },
        attendance: {
          totalWorkingDays: att.totalRecords || 0,
          presentUnits: att.presentUnits || 0,
          halfDays: att.halfDays || 0,
          absentDays: att.absentDays || 0,
          attendanceRate: att.attendanceRate ?? 0,
        },
      });

      const fileName = `Niyojan_Consolidated_Summary_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Consolidated Financial Report',
      });
    } catch (err: any) {
      Alert.alert('PDF Export Failed', err.message || 'Could not generate consolidated report');
    } finally {
      setActiveExport(null);
    }
  };

  // Profit & Loss PDF
  const handleExportPLPdf = async () => {
    setActiveExport('pl');
    try {
      const finRes = await apiRequest<{ data: { financials: any } }>('/reports/financial-summary');
      const fin = finRes?.data?.financials || {};

      const html = generateProfitLossStatementHtml({
        financials: {
          revenueEarnedPaise: fin.revenueEarnedPaise || 0,
          workerWagesAccruedPaise: fin.workerWagesAccruedPaise || 0,
          grossMarginPaise: fin.grossMarginPaise || 0,
          businessExpensesPaise: fin.businessExpensesPaise || 0,
          netOperatingProfitPaise: fin.netOperatingProfitPaise || 0,
          companyReceiptsPaise: fin.companyReceiptsPaise || 0,
          workerPaymentsPaise: fin.workerPaymentsPaise || 0,
          advancesPaidPaise: fin.advancesPaidPaise || 0,
          cashPositionPaise: fin.cashPositionPaise || 0,
        },
      });

      const fileName = `Niyojan_Profit_Loss_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Profit & Loss Statement',
      });
    } catch (err: any) {
      Alert.alert('PDF Export Failed', err.message || 'Could not generate P&L statement');
    } finally {
      setActiveExport(null);
    }
  };

  // Attendance Report PDF
  const handleExportAttendancePdf = async () => {
    setActiveExport('attendance');
    try {
      const attRes = await apiRequest<{ data: any }>('/reports/attendance');
      const att = attRes?.data || {};

      const html = generateAttendanceReportHtml({
        periodStart: att.periodStart || new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10),
        periodEnd: att.periodEnd || new Date().toISOString().slice(0, 10),
        totalWorkers: att.workerSummary?.length || 0,
        totalPresentUnits: att.presentUnits || 0,
        totalHalfDays: att.halfDays || 0,
        totalAbsentDays: att.absentDays || 0,
        totalEffectiveDays: att.totalEffectiveDays || 0,
        attendancePercentage: att.attendanceRate ?? 0,
        workerSummary: (att.workerSummary || []).map((w: any) => ({
          workerCode: w.workerCode || 'W',
          name: w.name,
          designation: w.designation || 'Worker',
          presentDays: w.presentDays || 0,
          halfDays: w.halfDays || 0,
          absentDays: w.absentDays || 0,
          effectiveDays: w.effectiveDays || 0,
          totalWorkerWagesPaise: w.totalWorkerWagesPaise,
          totalCompanyAmountPaise: w.totalCompanyAmountPaise,
        })),
      });

      const fileName = `Niyojan_Attendance_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Attendance Report',
      });
    } catch (err: any) {
      Alert.alert('PDF Export Failed', err.message || 'Could not generate attendance report');
    } finally {
      setActiveExport(null);
    }
  };

  // Expenses Report PDF
  const handleExportExpensesPdf = async () => {
    setActiveExport('expenses');
    try {
      const expRes = await apiRequest<{ data: any[] }>('/expenses');
      const expenses = expRes?.data || [];

      const totalAmountPaise = expenses.reduce((sum: number, e: any) => sum + (e.amountPaise || 0), 0);
      const catMap: Record<string, { totalAmountPaise: number; count: number }> = {};
      for (const e of expenses) {
        const cName = typeof e.categoryId === 'object' ? e.categoryId?.name : 'General Expense';
        if (!catMap[cName]) catMap[cName] = { totalAmountPaise: 0, count: 0 };
        catMap[cName].totalAmountPaise += e.amountPaise || 0;
        catMap[cName].count += 1;
      }
      const categoryBreakdown = Object.entries(catMap).map(([categoryName, data]) => ({
        categoryName,
        totalAmountPaise: data.totalAmountPaise,
        count: data.count,
      }));

      const html = generateExpenseReportHtml({
        totalExpensesPaise: totalAmountPaise,
        totalPaidPaise: totalAmountPaise,
        expenseCount: expenses.length,
        categoryBreakdown,
        expenses: expenses.map((e: any) => ({
          expenseDate: e.expenseDate,
          title: e.title,
          categoryName: typeof e.categoryId === 'object' ? e.categoryId?.name : 'Expense',
          paymentMethod: e.paymentMethod,
          amountPaise: e.amountPaise,
          description: e.description,
          isPaid: e.isPaid,
        })),
      });

      const fileName = `Niyojan_Expense_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Expense Report',
      });
    } catch (err: any) {
      Alert.alert('PDF Export Failed', err.message || 'Could not generate expense report');
    } finally {
      setActiveExport(null);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Report Export Center" subtitle="Official PDF Statements & 10-Sheet Excel" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Excel Backup Card */}
        <TouchableOpacity style={styles.tileCard} onPress={handleExportExcel} disabled={exportingExcel}>
          <View style={[styles.tileIconWrap, { backgroundColor: '#DCFCE7' }]}>
            <FileSpreadsheet size={24} color="#16A34A" />
          </View>
          <View style={styles.tileInfo}>
            <Text style={styles.tileTitle}>10-Sheet Excel Master Workbook</Text>
            <Text style={styles.tileSub}>
              Complete multi-sheet backup: Workers, Attendance, Payouts, Advances, Bills, Receipts & Expenses (.xlsx)
            </Text>
          </View>
          {exportingExcel ? (
            <ActivityIndicator size="small" color="#16A34A" />
          ) : (
            <Download size={18} color="#16A34A" />
          )}
        </TouchableOpacity>

        {/* Section Heading */}
        <Text style={styles.sectionHeader}>Official PDF Statements & Reports</Text>

        {/* PDF Option 1: Consolidated Financial Summary */}
        <TouchableOpacity
          style={styles.tileCard}
          onPress={handleExportConsolidatedPdf}
          disabled={activeExport !== null}
        >
          <View style={[styles.tileIconWrap, { backgroundColor: '#EFF6FF' }]}>
            <ShieldCheck size={24} color={THEME.colors.primaryNavy} />
          </View>
          <View style={styles.tileInfo}>
            <Text style={styles.tileTitle}>Consolidated Executive Report (PDF)</Text>
            <Text style={styles.tileSub}>
              Complete 11-part executive audit covering profit, dues, workforce, and cashflow.
            </Text>
          </View>
          {activeExport === 'summary' ? (
            <ActivityIndicator size="small" color={THEME.colors.primaryNavy} />
          ) : (
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          )}
        </TouchableOpacity>

        {/* PDF Option 2: Profit & Loss Statement */}
        <TouchableOpacity
          style={styles.tileCard}
          onPress={handleExportPLPdf}
          disabled={activeExport !== null}
        >
          <View style={[styles.tileIconWrap, { backgroundColor: '#E0F2FE' }]}>
            <TrendingUp size={24} color="#0284C7" />
          </View>
          <View style={styles.tileInfo}>
            <Text style={styles.tileTitle}>Profit & Loss Statement (PDF)</Text>
            <Text style={styles.tileSub}>
              Accrual operating margins vs physical cashflow liquidity movement.
            </Text>
          </View>
          {activeExport === 'pl' ? (
            <ActivityIndicator size="small" color="#0284C7" />
          ) : (
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          )}
        </TouchableOpacity>

        {/* PDF Option 3: Attendance Report */}
        <TouchableOpacity
          style={styles.tileCard}
          onPress={handleExportAttendancePdf}
          disabled={activeExport !== null}
        >
          <View style={[styles.tileIconWrap, { backgroundColor: '#ECFDF5' }]}>
            <CalendarCheck size={24} color="#16A36A" />
          </View>
          <View style={styles.tileInfo}>
            <Text style={styles.tileTitle}>Attendance Performance Report (PDF)</Text>
            <Text style={styles.tileSub}>
              Detailed worker attendance units, present rates, half-days, and earned wages.
            </Text>
          </View>
          {activeExport === 'attendance' ? (
            <ActivityIndicator size="small" color="#16A36A" />
          ) : (
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          )}
        </TouchableOpacity>

        {/* PDF Option 4: Business Expense Report */}
        <TouchableOpacity
          style={styles.tileCard}
          onPress={handleExportExpensesPdf}
          disabled={activeExport !== null}
        >
          <View style={[styles.tileIconWrap, { backgroundColor: '#FEF3C7' }]}>
            <Receipt size={24} color="#D97706" />
          </View>
          <View style={styles.tileInfo}>
            <Text style={styles.tileTitle}>Business Expense Report (PDF)</Text>
            <Text style={styles.tileSub}>
              Categorized site expenses, fuel, safety gear, tool replacements, and receipts.
            </Text>
          </View>
          {activeExport === 'expenses' ? (
            <ActivityIndicator size="small" color="#D97706" />
          ) : (
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 20, paddingBottom: 140 },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 16,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  tileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.card,
  },
  tileIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  tileInfo: {
    flex: 1,
  },
  tileTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  tileSub: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 3,
    lineHeight: 16,
  },
});
