import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Download, FileText, Calendar, Wallet } from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { LoadingState } from '../../components/LoadingState';
import { apiRequest } from '../../src/services/api';
import { generateWorkerSalaryStatementHtml, exportOrSharePdf } from '../../src/services/pdf';

export default function WorkerStatementScreen() {
  const { id } = useLocalSearchParams();
  const [exporting, setExporting] = useState(false);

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
    if (!worker) return;
    setExporting(true);
    try {
      const html = generateWorkerSalaryStatementHtml({
        worker: {
          workerCode: worker.workerCode,
          name: worker.name,
          designationName: worker.designationId?.name || worker.designationName,
          phone: worker.phone,
          joiningDate: worker.joiningDate,
        },
        financials: {
          totalEarnedWagesPaise: fin?.totalEarnedWagesPaise || 0,
          totalSalaryPaidPaise: fin?.totalSalaryPaidPaise || 0,
          totalAdvancesPaise: fin?.totalAdvancesPaise || 0,
          totalAdjustmentsPaise: fin?.totalAdjustmentsPaise || 0,
          totalReceivedPaise: fin?.totalReceivedPaise || 0,
          remainingWagesPaise: fin?.remainingWagesPaise || 0,
          advanceBalancePaise: fin?.advanceBalancePaise || 0,
        },
        attendanceRecords: attendance,
        transactions,
      });

      const fileName = `Niyojan_Worker_Statement_${worker.workerCode}_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: `Share Statement - ${worker.name}`,
      });
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export statement');
    } finally {
      setExporting(false);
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
            loading={exporting}
            size="sm"
            icon={<Download size={16} color={THEME.colors.white} />}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Earnings & Balance Overview</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Total Wages Earned:</Text>
            <Text style={styles.bold}>{formatINR(fin?.totalEarnedWagesPaise || 0)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Salary Paid:</Text>
            <Text style={styles.bold}>{formatINR(fin?.totalSalaryPaidPaise || 0)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Advances Given:</Text>
            <Text style={[styles.bold, { color: THEME.colors.warning }]}>{formatINR(fin?.totalAdvancesPaise || 0)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={{ fontWeight: '700', color: THEME.colors.primaryNavy }}>Pending Wages to Pay:</Text>
            <Text style={[styles.bold, { color: THEME.colors.primaryBlue, fontSize: 16 }]}>
              {formatINR(fin?.remainingWagesPaise || 0)}
            </Text>
          </View>
        </Card>

        <Text style={styles.sectionHeader}>Transactions ({transactions.length})</Text>
        {transactions.map((t: any) => (
          <Card key={t._id} style={styles.txCard}>
            <View style={styles.row}>
              <Text style={styles.txType}>{t.type === 'salary_payment' ? 'Salary Payment' : t.type === 'advance' ? 'Advance Disbursal' : t.type}</Text>
              <Text style={styles.txAmt}>{formatINR(t.amountPaise)}</Text>
            </View>
            <Text style={styles.txSub}>
              {t.paymentDate?.split('T')[0]} • {t.paymentMethod.toUpperCase()} {t.transactionReference ? `• Ref: ${t.transactionReference}` : ''}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 16, paddingBottom: 140 },
  card: { padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: THEME.colors.primaryNavy, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  label: { color: THEME.colors.secondaryText, fontSize: 13 },
  bold: { fontWeight: '700', color: THEME.colors.primaryNavy, fontSize: 13 },
  divider: { height: 1, backgroundColor: THEME.colors.border, marginVertical: 8 },
  sectionHeader: { fontSize: 15, fontWeight: '700', color: THEME.colors.primaryNavy, marginTop: 12, marginBottom: 8 },
  txCard: { padding: 12, marginBottom: 8 },
  txType: { fontSize: 13, fontWeight: '600', color: THEME.colors.primaryNavy },
  txAmt: { fontSize: 13, fontWeight: '700', color: THEME.colors.primaryNavy },
  txSub: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 2 },
});
