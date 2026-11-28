import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Print from 'expo-print';
import { Download } from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { LoadingState } from '../../components/LoadingState';
import { apiRequest } from '../../src/services/api';

export default function WorkerStatementScreen() {
  const { id } = useLocalSearchParams();

  const { data, isLoading } = useQuery({
    queryKey: ['worker-statement', id],
    queryFn: () => apiRequest(`/workers/${id}/statement`),
  });

  if (isLoading) {
    return <LoadingState message="Generating statement..." />;
  }

  const statement = data?.data;
  const worker = statement?.worker;
  const fin = statement?.financials;
  const attendance = statement?.attendance || [];
  const transactions = statement?.transactions || [];

  const handlePrint = async () => {
    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Worker Statement - ${worker?.name}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #172B4D; padding: 24px; }
            h1 { color: #173B70; margin-bottom: 4px; }
            .sub { color: #64748B; font-size: 13px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 20px; }
            th, td { text-align: left; padding: 8px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }
            th { background-color: #F8FAFC; color: #173B70; }
            .amt { text-align: right; }
          </style>
        </head>
        <body>
          <h1>Worker Statement: ${worker?.name} (${worker?.workerCode})</h1>
          <div class="sub">Generated on ${new Date().toLocaleDateString()}</div>
          
          <h3>Financial Summary</h3>
          <table>
            <tr><td>Total Earned Wages</td><td class="amt">${formatINR(fin?.totalEarnedWagesPaise || 0)}</td></tr>
            <tr><td>Salary Payments</td><td class="amt">${formatINR(fin?.totalSalaryPaidPaise || 0)}</td></tr>
            <tr><td>Advances</td><td class="amt">${formatINR(fin?.totalAdvancesPaise || 0)}</td></tr>
            <tr><td>Total Money Received</td><td class="amt"><strong>${formatINR(fin?.totalReceivedPaise || 0)}</strong></td></tr>
            <tr><td>Remaining Wages Due</td><td class="amt"><strong>${formatINR(fin?.remainingWagesPaise || 0)}</strong></td></tr>
          </table>

          <h3>Transaction History</h3>
          <table>
            <tr><th>Date</th><th>Type</th><th>Method</th><th>Reference</th><th class="amt">Amount</th></tr>
            ${transactions.map((t: any) => `
              <tr>
                <td>${t.paymentDate?.split('T')[0]}</td>
                <td>${t.type}</td>
                <td>${t.paymentMethod}</td>
                <td>${t.transactionReference || '-'}</td>
                <td class="amt">${formatINR(t.amountPaise)}</td>
              </tr>
            `).join('')}
          </table>
        </body>
        </html>
      `;
      await Print.printAsync({ html });
    } catch (err: any) {
      Alert.alert('Print Error', err.message || 'Failed to print statement');
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Worker Statement"
        subtitle={worker?.name}
        showBack
        rightAction={
          <Button
            title="Export PDF"
            onPress={handlePrint}
            size="sm"
            icon={<Download size={16} color={THEME.colors.white} />}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Account Overview</Text>
          <View style={styles.row}><Text>Earned Wages:</Text><Text style={styles.bold}>{formatINR(fin?.totalEarnedWagesPaise || 0)}</Text></View>
          <View style={styles.row}><Text>Salary Paid:</Text><Text style={styles.bold}>{formatINR(fin?.totalSalaryPaidPaise || 0)}</Text></View>
          <View style={styles.row}><Text>Advances:</Text><Text style={styles.bold}>{formatINR(fin?.totalAdvancesPaise || 0)}</Text></View>
          <View style={styles.divider} />
          <View style={styles.row}><Text style={{ fontWeight: '700' }}>Remaining Due:</Text><Text style={[styles.bold, { color: THEME.colors.primaryBlue }]}>{formatINR(fin?.remainingWagesPaise || 0)}</Text></View>
        </Card>

        <Text style={styles.sectionHeader}>Transactions ({transactions.length})</Text>
        {transactions.map((t: any) => (
          <Card key={t._id} style={styles.txCard}>
            <View style={styles.row}>
              <Text style={styles.txType}>{t.type.replace('_', ' ')}</Text>
              <Text style={styles.txAmt}>{formatINR(t.amountPaise)}</Text>
            </View>
            <Text style={styles.txSub}>{t.paymentDate?.split('T')[0]} • {t.paymentMethod} {t.transactionReference ? `• Ref: ${t.transactionReference}` : ''}</Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 16, paddingBottom: 40 },
  card: { padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: THEME.colors.primaryNavy, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  bold: { fontWeight: '700' },
  divider: { height: 1, backgroundColor: THEME.colors.border, marginVertical: 6 },
  sectionHeader: { fontSize: 15, fontWeight: '700', color: THEME.colors.primaryNavy, marginTop: 12, marginBottom: 8 },
  txCard: { padding: 12, marginBottom: 8 },
  txType: { fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  txAmt: { fontSize: 13, fontWeight: '700' },
  txSub: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 2 },
});
