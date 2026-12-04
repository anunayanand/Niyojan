import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, CheckCircle2, Lock, Download } from 'lucide-react-native';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';
import { generateCompanyBillingStatementHtml, exportOrSharePdf } from '../../src/services/pdf';

export default function BillingDetailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');

  // Default period: 1st to 15th, or 16th to end of month
  const defaultStart = `${y}-${m}-01`;
  const defaultEnd = `${y}-${m}-15`;

  const [periodStart, setPeriodStart] = useState(defaultStart);
  const [periodEnd, setPeriodEnd] = useState(defaultEnd);
  const [notes, setNotes] = useState('');
  const [generatedDraft, setGeneratedDraft] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    if (!generatedDraft) return;
    setExportingPdf(true);
    try {
      const html = generateCompanyBillingStatementHtml({
        billingNumber: generatedDraft.billingNumber,
        periodStart: generatedDraft.periodStart,
        periodEnd: generatedDraft.periodEnd,
        status: generatedDraft.status || 'draft',
        totalAmountPaise: generatedDraft.totalAmountPaise || 0,
        totalReceivedPaise: generatedDraft.totalReceivedPaise || 0,
        outstandingPaise: generatedDraft.outstandingPaise || generatedDraft.totalAmountPaise || 0,
        items: generatedDraft.items || [],
        notes: generatedDraft.notes,
      });

      const fileName = `Niyojan_Company_Billing_${generatedDraft.billingNumber}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: `Share Statement - ${generatedDraft.billingNumber}`,
      });
    } catch (err: any) {
      Alert.alert('Export Error', err.message || 'Could not export billing PDF');
    } finally {
      setExportingPdf(false);
    }
  };

  const generateMutation = useMutation({
    mutationFn: () =>
      apiRequest('/billing/generate', {
        method: 'POST',
        body: JSON.stringify({
          periodStart,
          periodEnd,
          notes: notes.trim() || undefined,
        }),
      }),
    onSuccess: (res) => {
      setGeneratedDraft(res.data);
      queryClient.invalidateQueries({ queryKey: ['billing-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to generate billing draft');
    },
  });

  const finalizeMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/billing/${id}/finalize`, {
        method: 'POST',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-list'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      Alert.alert('Finalized', 'Billing period successfully locked and finalized');
      router.back();
    },
    onError: (err: any) => {
      Alert.alert('Error', err.message || 'Failed to finalize billing');
    },
  });

  const handleGenerate = () => {
    if (!periodStart || !periodEnd) {
      setErrorMessage('Please specify start and end dates');
      return;
    }
    setErrorMessage('');
    generateMutation.mutate();
  };

  return (
    <View style={styles.container}>
      <Header title="Company Billing" subtitle="Generate & Finalize Bills" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Billing Period Configuration</Text>
          <View style={{ flexDirection: 'row' }}>
            <View style={{ flex: 1, marginRight: 6 }}>
              <Input
                label="Start Date (YYYY-MM-DD)"
                value={periodStart}
                onChangeText={setPeriodStart}
                placeholder="2026-11-01"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 6 }}>
              <Input
                label="End Date (YYYY-MM-DD)"
                value={periodEnd}
                onChangeText={setPeriodEnd}
                placeholder="2026-11-15"
              />
            </View>
          </View>

          <Input
            label="Notes / Project Name"
            placeholder="e.g. Phase 1 Electrical & Civil Contract"
            value={notes}
            onChangeText={setNotes}
          />

          <Button
            title="Generate Billing Draft"
            onPress={handleGenerate}
            loading={generateMutation.isPending}
            icon={<FileText size={18} color={THEME.colors.white} />}
            style={{ marginTop: 10 }}
          />
        </Card>

        {generatedDraft && (
          <View style={{ marginTop: 12 }}>
            <Card style={styles.draftCard}>
              <View style={styles.draftHeader}>
                <View>
                  <Text style={styles.billNumber}>{generatedDraft.billingNumber}</Text>
                  <Text style={styles.billDates}>
                    {generatedDraft.periodStart} to {generatedDraft.periodEnd}
                  </Text>
                </View>
                <Text style={styles.totalAmount}>{formatINR(generatedDraft.totalAmountPaise)}</Text>
              </View>

              <Text style={styles.breakdownTitle}>Worker Attendance Breakdown:</Text>
              {generatedDraft.items?.map((item: any) => (
                <View key={item.workerId} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.workerName}>{item.workerName} ({item.workerCode})</Text>
                    <Text style={styles.workerSub}>
                      Days: {item.effectiveDays} • Rate: {formatINR(item.companyDailyRatePaise)}/day
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>{formatINR(item.totalAmountPaise)}</Text>
                </View>
              ))}

              <View style={{ flexDirection: 'row', marginTop: 16 }}>
                <Button
                  title="Export PDF"
                  onPress={handleExportPdf}
                  loading={exportingPdf}
                  icon={<Download size={16} color={THEME.colors.primaryNavy} />}
                  variant="outline"
                  style={{ flex: 1, marginRight: 8 }}
                />
                <Button
                  title="Finalize & Lock Bill"
                  onPress={() => finalizeMutation.mutate(generatedDraft._id)}
                  loading={finalizeMutation.isPending}
                  icon={<Lock size={16} color={THEME.colors.white} />}
                  variant="primary"
                  style={{ flex: 1, marginLeft: 8 }}
                />
              </View>
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 16, paddingBottom: 140 },
  card: { padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: THEME.colors.primaryNavy, marginBottom: 10 },
  errorBox: {
    backgroundColor: THEME.colors.errorBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.error,
  },
  errorText: { color: THEME.colors.error, fontSize: 13 },
  draftCard: { padding: 16, backgroundColor: THEME.colors.white },
  draftHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  billNumber: { fontSize: 16, fontWeight: '700', color: THEME.colors.primaryNavy },
  billDates: { fontSize: 12, color: THEME.colors.secondaryText, marginTop: 2 },
  totalAmount: { fontSize: 18, fontWeight: '800', color: THEME.colors.primaryBlue },
  breakdownTitle: { fontSize: 13, fontWeight: '700', color: THEME.colors.primaryText, marginVertical: 8 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  workerName: { fontSize: 13, fontWeight: '600', color: THEME.colors.primaryText },
  workerSub: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 2 },
  itemTotal: { fontSize: 13, fontWeight: '700', color: THEME.colors.primaryNavy },
});
