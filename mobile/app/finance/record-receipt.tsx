import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';
import { IBillingPeriod } from '../../src/types';

export default function RecordReceiptScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [amountRupees, setAmountRupees] = useState('');
  const [commissionPercentStr, setCommissionPercentStr] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'upi' | 'cash'>('bank_transfer');
  const [transactionReference, setTransactionReference] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const grossRupees = parseFloat(amountRupees || '0') || 0;
  const commissionPct = Math.max(0, Math.min(100, parseFloat(commissionPercentStr || '0') || 0));
  const grossPaise = Math.round(grossRupees * 100);
  const commissionPaise = Math.round((grossPaise * commissionPct) / 100);
  const netPaise = Math.max(0, grossPaise - commissionPaise);

  // Fetch unpaid or partially paid billing periods for allocation
  const { data: outstandingData } = useQuery({
    queryKey: ['company-payments-outstanding'],
    queryFn: () => apiRequest('/company-payments/outstanding'),
  });

  const unpaidBillings: IBillingPeriod[] = outstandingData?.data?.unpaidBillings || [];
  const [allocations, setAllocations] = useState<Record<string, string>>({});

  const handleAllocationChange = (billingId: string, val: string) => {
    setAllocations((prev) => ({
      ...prev,
      [billingId]: val,
    }));
  };

  const receiptMutation = useMutation({
    mutationFn: async () => {
      // Prepare allocations array
      const allocArray: Array<{ billingPeriodId: string; amountPaise: number }> = [];
      for (const [bId, val] of Object.entries(allocations)) {
        const p = parseFloat(val);
        if (!isNaN(p) && p > 0) {
          allocArray.push({
            billingPeriodId: bId,
            amountPaise: Math.round(p * 100),
          });
        }
      }

      return apiRequest('/company-payments', {
        method: 'POST',
        body: JSON.stringify({
          grossAmountPaise: grossPaise,
          commissionPercent: commissionPct,
          amountPaise: netPaise,
          paymentMethod,
          transactionReference: transactionReference.trim() || undefined,
          notes: notes.trim() || undefined,
          allocations: allocArray.length > 0 ? allocArray : undefined,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['receipts-list'] });
      queryClient.invalidateQueries({ queryKey: ['billing-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      Alert.alert('Success', 'Company payment receipt successfully recorded');
      router.back();
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to record company payment');
    },
  });

  const handleSubmit = () => {
    const amt = parseFloat(amountRupees);
    if (isNaN(amt) || amt <= 0) {
      setErrorMessage('Please enter a valid receipt amount');
      return;
    }
    const pct = parseFloat(commissionPercentStr || '0');
    if (isNaN(pct) || pct < 0 || pct >= 100) {
      setErrorMessage('Company Commission % must be between 0 and 99.99');
      return;
    }
    if (netPaise <= 0) {
      setErrorMessage('Net amount after commission must be greater than zero');
      return;
    }
    if (paymentMethod === 'upi' && !transactionReference.trim()) {
      setErrorMessage('Transaction ID is required for UPI payments');
      return;
    }
    if (paymentMethod === 'bank_transfer' && !transactionReference.trim()) {
      setErrorMessage('Bank reference number / UTR is required for bank transfers');
      return;
    }

    setErrorMessage('');
    receiptMutation.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Record Company Receipt" subtitle="Receive payment installments" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Input
          label="Gross Receipt Amount (INR) *"
          placeholder="e.g. 50000"
          value={amountRupees}
          onChangeText={setAmountRupees}
          keyboardType="numeric"
        />

        <Input
          label="Company Commission (%)"
          placeholder="e.g. 5"
          value={commissionPercentStr}
          onChangeText={setCommissionPercentStr}
          keyboardType="numeric"
        />

        {grossPaise > 0 && (
          <Card style={styles.commissionPreviewCard}>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Gross Amount</Text>
              <Text style={styles.previewVal}>{formatINR(grossPaise)}</Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Company Commission ({commissionPct}%)</Text>
              <Text style={[styles.previewVal, { color: THEME.colors.warning }]}>
                - {formatINR(commissionPaise)}
              </Text>
            </View>
            <View style={styles.previewDivider} />
            <View style={styles.previewRow}>
              <Text style={styles.previewNetLabel}>Net Amount Received</Text>
              <Text style={styles.previewNetVal}>{formatINR(netPaise)}</Text>
            </View>
          </Card>
        )}

        <Text style={styles.fieldLabel}>Payment Method</Text>
        <View style={styles.typeRow}>
          <Button
            title="Bank Transfer / NEFT"
            variant={paymentMethod === 'bank_transfer' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('bank_transfer')}
            style={{ flex: 1, marginRight: 4 }}
          />
          <Button
            title="UPI"
            variant={paymentMethod === 'upi' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('upi')}
            style={{ flex: 1, marginHorizontal: 4 }}
          />
          <Button
            title="Cash"
            variant={paymentMethod === 'cash' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('cash')}
            style={{ flex: 1, marginLeft: 4 }}
          />
        </View>

        {paymentMethod !== 'cash' && (
          <Input
            label={paymentMethod === 'upi' ? 'UPI Transaction ID *' : 'Bank UTR / Reference *'}
            placeholder="Enter payment reference number"
            value={transactionReference}
            onChangeText={setTransactionReference}
          />
        )}

        <Input
          label="Notes (Optional)"
          placeholder="e.g. 2nd installment for November billing"
          value={notes}
          onChangeText={setNotes}
        />

        {/* Allocate to Billing Periods */}
        <Text style={[styles.fieldLabel, { marginTop: 16 }]}>
          Allocate to Billing Periods (Optional)
        </Text>
        <Text style={styles.helpText}>
          Specify how much of this receipt covers which finalized billing period:
        </Text>

        {unpaidBillings.length === 0 ? (
          <Text style={styles.emptyNote}>No unpaid billing periods currently outstanding.</Text>
        ) : (
          unpaidBillings.map((b) => (
            <Card key={b._id} style={styles.allocCard}>
              <View style={styles.allocHeader}>
                <Text style={styles.allocTitle}>{b.billingNumber}</Text>
                <Text style={styles.allocDue}>Outstanding: {formatINR(b.outstandingPaise)}</Text>
              </View>
              <Text style={styles.allocPeriod}>Period: {b.periodStart} to {b.periodEnd}</Text>
              <Input
                label="Amount to allocate (INR)"
                placeholder={`Max ${b.outstandingPaise / 100}`}
                value={allocations[b._id] || ''}
                onChangeText={(val) => handleAllocationChange(b._id, val)}
                keyboardType="numeric"
              />
            </Card>
          ))
        )}

        <Button
          title="Confirm & Record Receipt"
          onPress={handleSubmit}
          loading={receiptMutation.isPending}
          size="lg"
          style={{ marginTop: 20 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 20, paddingBottom: 140 },
  commissionPreviewCard: {
    padding: 14,
    marginBottom: 14,
    backgroundColor: THEME.colors.lightBlue,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 3,
  },
  previewLabel: { fontSize: 12.5, color: THEME.colors.secondaryText, fontWeight: '500' },
  previewVal: { fontSize: 13, color: THEME.colors.primaryText, fontWeight: '700' },
  previewDivider: { height: 1, backgroundColor: '#D8E5FB', marginVertical: 6 },
  previewNetLabel: { fontSize: 13.5, color: THEME.colors.primaryNavy, fontWeight: '700' },
  previewNetVal: { fontSize: 15, color: THEME.colors.success, fontWeight: '800' },
  errorBox: {
    backgroundColor: THEME.colors.errorBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.error,
  },
  errorText: { color: THEME.colors.error, fontSize: 13 },
  fieldLabel: { fontSize: 14, fontWeight: '500', color: THEME.colors.primaryText, marginVertical: 6 },
  typeRow: { flexDirection: 'row', marginBottom: 12 },
  helpText: { fontSize: 12, color: THEME.colors.secondaryText, marginBottom: 8 },
  emptyNote: { fontSize: 12, color: THEME.colors.secondaryText, fontStyle: 'italic', marginVertical: 8 },
  allocCard: { padding: 12, marginBottom: 8 },
  allocHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  allocTitle: { fontSize: 13, fontWeight: '700', color: THEME.colors.primaryNavy },
  allocDue: { fontSize: 13, fontWeight: '700', color: THEME.colors.error },
  allocPeriod: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 2, marginBottom: 6 },
});
