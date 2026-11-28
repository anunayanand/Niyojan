import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { FileSpreadsheet, FileText, Download } from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { apiRequest, API_BASE_URL } from '../../src/services/api';

export default function ExportScreen() {
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportExcel = async () => {
    setExportingExcel(true);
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
      setExportingExcel(false);
    }
  };

  const handlePrintPdf = async () => {
    setExportingPdf(true);
    try {
      const res = await apiRequest('/reports/financial-summary');
      const fin = res.data?.financials || {};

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
          <div class="footer">Generated on ${new Date().toLocaleString()} by Niyojan Single-Administrator System.</div>
        </body>
        </html>
      `;
      await Print.printAsync({ html });
    } catch (err: any) {
      Alert.alert('PDF Error', err.message || 'Failed to print PDF');
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Export Center" subtitle="Download Reports in Excel & PDF" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Excel Export Card */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconWrap, { backgroundColor: '#DCFCE7' }]}>
              <FileSpreadsheet size={28} color="#16A34A" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.title}>10-Sheet Excel Workbook</Text>
              <Text style={styles.sub}>
                Complete backup with Worker Details, Designations, Attendance, Earnings, Payments, Advances, Billing, Receipts, Expenses, and Summary.
              </Text>
            </View>
          </View>

          <Button
            title="Download & Share Excel (.xlsx)"
            onPress={handleExportExcel}
            loading={exportingExcel}
            size="md"
            icon={<Download size={16} color={THEME.colors.white} />}
            style={{ marginTop: 14 }}
          />
        </Card>

        {/* PDF Statement Card */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconWrap, { backgroundColor: '#E0F2FE' }]}>
              <FileText size={28} color="#0284C7" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.title}>Printable PDF Statement</Text>
              <Text style={styles.sub}>
                Official clean financial summary document ready to print or share.
              </Text>
            </View>
          </View>

          <Button
            title="Generate Printable PDF"
            onPress={handlePrintPdf}
            loading={exportingPdf}
            variant="secondary"
            size="md"
            icon={<Download size={16} color={THEME.colors.primaryNavy} />}
            style={{ marginTop: 14 }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 16, paddingBottom: 40 },
  card: { padding: 18, marginBottom: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: THEME.colors.primaryNavy },
  sub: { fontSize: 12, color: THEME.colors.secondaryText, marginTop: 4, lineHeight: 16 },
});
