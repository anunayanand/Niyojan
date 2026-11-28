import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import {
  FileSpreadsheet,
  FileText,
  Upload,
  Calendar,
  Download,
  IndianRupee,
  Users,
  CheckCircle,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../../src/constants/theme';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { LoadingState } from '../../../components/LoadingState';
import { apiRequest, API_BASE_URL } from '../../../src/services/api';

export default function ReportsScreen() {
  const router = useRouter();
  const [filterPeriod, setFilterPeriod] = useState<'today' | 'this_month' | 'prev_month' | 'all'>('this_month');
  const [exporting, setExporting] = useState(false);

  // Compute dates based on period
  const getDateRange = () => {
    const now = new Date();
    if (filterPeriod === 'today') {
      const today = now.toISOString().split('T')[0];
      return { startDate: today, endDate: today };
    }
    if (filterPeriod === 'this_month') {
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      return { startDate: `${y}-${m}-01`, endDate: now.toISOString().split('T')[0] };
    }
    if (filterPeriod === 'prev_month') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const y = prev.getFullYear();
      const m = String(prev.getMonth() + 1).padStart(2, '0');
      const lastDay = new Date(y, prev.getMonth() + 1, 0).getDate();
      return { startDate: `${y}-${m}-01`, endDate: `${y}-${m}-${lastDay}` };
    }
    return {};
  };

  const { startDate, endDate } = getDateRange();

  const { data: finData, isLoading, refetch } = useQuery({
    queryKey: ['report-financials', startDate, endDate],
    queryFn: () => {
      let q = '/reports/financial-summary';
      if (startDate && endDate) q += `?startDate=${startDate}&endDate=${endDate}`;
      return apiRequest(q);
    },
  });

  const { data: attReportData } = useQuery({
    queryKey: ['report-attendance', startDate, endDate],
    queryFn: () => {
      let q = '/reports/attendance';
      if (startDate && endDate) q += `?startDate=${startDate}&endDate=${endDate}`;
      return apiRequest(q);
    },
  });

  const fin = finData?.data?.financials || {};
  const att = attReportData?.data || { totalRecords: 0, workerSummary: [] };

  // Handle Excel Export (download & share)
  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const downloadUrl = `${API_BASE_URL}/exports/excel`;
      const fileUri = `${FileSystem.cacheDirectory}Niyojan_Complete_Report_${Date.now()}.xlsx`;

      const downloadRes = await FileSystem.downloadAsync(downloadUrl, fileUri);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadRes.uri);
      } else {
        Alert.alert('Download Complete', `File saved to ${downloadRes.uri}`);
      }
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export Excel file');
    } finally {
      setExporting(false);
    }
  };

  // Handle PDF Statement generation
  const handlePrintPdf = async () => {
    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Financial Report - Niyojan</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #172B4D; padding: 24px; }
            h1 { color: #173B70; margin-bottom: 4px; }
            .subtitle { color: #64748B; font-size: 14px; margin-bottom: 24px; }
            .card { border: 1px solid #E2E8F0; border-radius: 8px; padding: 16px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { text-align: left; padding: 10px; border-bottom: 1px solid #E2E8F0; }
            th { background-color: #F8FAFC; color: #173B70; font-size: 13px; }
            .amount { text-align: right; font-weight: bold; }
            .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #64748B; }
          </style>
        </head>
        <body>
          <h1>Niyojan Workforce System</h1>
          <div class="subtitle">Complete Financial & Operational Performance Report</div>
          
          <div class="card">
            <h3>Financial Summary (INR)</h3>
            <table>
              <tr><td>Company Revenue Earned</td><td class="amount">${formatINR(fin.revenueEarnedPaise || 0)}</td></tr>
              <tr><td>Worker Wages Accrued</td><td class="amount">${formatINR(fin.workerWagesAccruedPaise || 0)}</td></tr>
              <tr><td><strong>Gross Margin</strong></td><td class="amount">${formatINR(fin.grossMarginPaise || 0)}</td></tr>
              <tr><td>Business Expenses</td><td class="amount">${formatINR(fin.businessExpensesPaise || 0)}</td></tr>
              <tr><td><strong>Net Operating Profit</strong></td><td class="amount">${formatINR(fin.netOperatingProfitPaise || 0)}</td></tr>
              <tr><td>Company Receipts (Cash in)</td><td class="amount">${formatINR(fin.companyReceiptsPaise || 0)}</td></tr>
              <tr><td><strong>Cash Position</strong></td><td class="amount">${formatINR(fin.cashPositionPaise || 0)}</td></tr>
            </table>
          </div>

          <div class="footer">
            Generated on ${new Date().toLocaleString()} by Niyojan Single-Administrator System.
          </div>
        </body>
        </html>
      `;

      await Print.printAsync({ html });
    } catch (err: any) {
      Alert.alert('PDF Error', err.message || 'Failed to print PDF');
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Reports & Analytics"
        subtitle="10-Sheet Excel, PDF Statements & Imports"
      />

      {/* Date Filter Bar */}
      <View style={styles.filterStrip}>
        <TouchableOpacity
          style={[styles.filterChip, filterPeriod === 'today' && styles.filterChipActive]}
          onPress={() => setFilterPeriod('today')}
        >
          <Text style={[styles.filterText, filterPeriod === 'today' && styles.filterTextActive]}>Today</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, filterPeriod === 'this_month' && styles.filterChipActive]}
          onPress={() => setFilterPeriod('this_month')}
        >
          <Text style={[styles.filterText, filterPeriod === 'this_month' && styles.filterTextActive]}>This Month</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, filterPeriod === 'prev_month' && styles.filterChipActive]}
          onPress={() => setFilterPeriod('prev_month')}
        >
          <Text style={[styles.filterText, filterPeriod === 'prev_month' && styles.filterTextActive]}>Prev Month</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, filterPeriod === 'all' && styles.filterChipActive]}
          onPress={() => setFilterPeriod('all')}
        >
          <Text style={[styles.filterText, filterPeriod === 'all' && styles.filterTextActive]}>All Time</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Export & Import Action Buttons */}
        <View style={styles.exportGrid}>
          <TouchableOpacity style={styles.exportTile} onPress={handleExportExcel} disabled={exporting}>
            <View style={[styles.tileIcon, { backgroundColor: '#DCFCE7' }]}>
              <FileSpreadsheet size={24} color="#16A34A" />
            </View>
            <Text style={styles.tileTitle}>Export Excel</Text>
            <Text style={styles.tileSub}>10 Structured Sheets</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exportTile} onPress={handlePrintPdf}>
            <View style={[styles.tileIcon, { backgroundColor: '#E0F2FE' }]}>
              <FileText size={24} color="#0284C7" />
            </View>
            <Text style={styles.tileTitle}>Export PDF</Text>
            <Text style={styles.tileSub}>Printable Statement</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exportTile} onPress={() => router.push('/reports/import')}>
            <View style={[styles.tileIcon, { backgroundColor: '#FEF3C7' }]}>
              <Upload size={24} color="#D97706" />
            </View>
            <Text style={styles.tileTitle}>Import Excel</Text>
            <Text style={styles.tileSub}>Historical Workbook</Text>
          </TouchableOpacity>
        </View>

        {/* Aggregated Performance Cards */}
        {isLoading ? (
          <LoadingState message="Generating reports..." />
        ) : (
          <>
            <Text style={styles.sectionTitle}>Financial Performance</Text>
            <Card style={styles.card}>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Gross Margin</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.success }]}>{formatINR(fin.grossMarginPaise || 0)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Net Operating Profit</Text>
                <Text style={[styles.metricVal, { color: THEME.colors.primaryBlue }]}>{formatINR(fin.netOperatingProfitPaise || 0)}</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>Cash Position</Text>
                <Text style={styles.metricVal}>{formatINR(fin.cashPositionPaise || 0)}</Text>
              </View>
            </Card>

            <Text style={styles.sectionTitle}>Attendance Overview ({att.totalRecords} records)</Text>
            <Card style={styles.card}>
              {att.workerSummary?.slice(0, 5).map((w: any) => (
                <View key={w.workerId} style={styles.workerRow}>
                  <View>
                    <Text style={styles.workerName}>{w.name}</Text>
                    <Text style={styles.workerDes}>{w.designation} • {w.effectiveDays} days</Text>
                  </View>
                  <Text style={styles.workerEarned}>{formatINR(w.totalWorkerWagesPaise)}</Text>
                </View>
              ))}
            </Card>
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
  filterStrip: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: THEME.colors.mainBackground,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: THEME.colors.primaryNavy,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  filterTextActive: {
    color: THEME.colors.white,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  exportGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  exportTile: {
    flex: 1,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  tileSub: {
    fontSize: 10,
    color: THEME.colors.secondaryText,
    marginTop: 2,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 14,
    marginBottom: 8,
  },
  card: {
    padding: 14,
    marginBottom: 10,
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
  },
  workerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  workerName: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  workerDes: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  workerEarned: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
});
