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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { THEME, formatINR } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';
import { IWorker } from '../../src/types';

export default function RecordPaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const queryClient = useQueryClient();

  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(
    typeof params.workerId === 'string' ? params.workerId : ''
  );
  const [type, setType] = useState<'salary_payment' | 'advance'>('salary_payment');
  const [amountRupees, setAmountRupees] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'bank_transfer'>('upi');
  const [transactionReference, setTransactionReference] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch active workers
  const { data: workersData } = useQuery({
    queryKey: ['workers-active'],
    queryFn: () => apiRequest('/workers?isActive=true'),
  });

  const workers: IWorker[] = workersData?.data || [];

  // Fetch selected worker summary to display outstanding wages and advance balance before payment
  const { data: workerSummaryData } = useQuery({
    queryKey: ['worker-summary', selectedWorkerId],
    queryFn: () => apiRequest(`/workers/${selectedWorkerId}/summary`),
    enabled: !!selectedWorkerId,
  });

  const fin = workerSummaryData?.data?.financials;

  const paymentMutation = useMutation({
    mutationFn: async () => {
      const amountPaise = Math.round(parseFloat(amountRupees || '0') * 100);

      return apiRequest('/worker-transactions', {
        method: 'POST',
        body: JSON.stringify({
          workerId: selectedWorkerId,
          type,
          amountPaise,
          paymentMethod,
          transactionReference: transactionReference.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worker-summary', selectedWorkerId] });
      queryClient.invalidateQueries({ queryKey: ['worker-transactions-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      Alert.alert('Success', 'Payment successfully recorded in ledger');
      router.back();
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to record payment');
    },
  });

  const handleSubmit = () => {
    if (!selectedWorkerId) {
      setErrorMessage('Please select a worker');
      return;
    }
    const amt = parseFloat(amountRupees);
    if (isNaN(amt) || amt <= 0) {
      setErrorMessage('Please enter a valid amount');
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
    paymentMutation.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Record Worker Payment" subtitle="Pay salary or disburse advance" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Worker Selector */}
        <Text style={styles.fieldLabel}>Select Worker</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {workers.map((w) => (
            <Button
              key={w._id}
              title={`${w.name} (${w.workerCode})`}
              variant={selectedWorkerId === w._id ? 'primary' : 'secondary'}
              size="sm"
              onPress={() => setSelectedWorkerId(w._id)}
              style={{ marginRight: 8 }}
            />
          ))}
        </ScrollView>

        {/* Display Current Balances */}
        {fin && (
          <Card style={styles.balanceCard}>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceLabel}>Remaining Wages Due:</Text>
              <Text style={[styles.balanceVal, { color: THEME.colors.primaryBlue }]}>
                {formatINR(fin.remainingWagesPaise)}
              </Text>
            </View>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceLabel}>Current Advance Balance:</Text>
              <Text style={[styles.balanceVal, { color: THEME.colors.warning }]}>
                {formatINR(fin.advanceBalancePaise)}
              </Text>
            </View>
          </Card>
        )}

        {/* Transaction Type */}
        <Text style={styles.fieldLabel}>Payment Type</Text>
        <View style={styles.typeRow}>
          <Button
            title="Salary Payment"
            variant={type === 'salary_payment' ? 'primary' : 'secondary'}
            onPress={() => setType('salary_payment')}
            style={{ flex: 1, marginRight: 6 }}
          />
          <Button
            title="Advance Disbursal"
            variant={type === 'advance' ? 'primary' : 'secondary'}
            onPress={() => setType('advance')}
            style={{ flex: 1, marginLeft: 6 }}
          />
        </View>

        <Input
          label="Amount (INR)"
          placeholder="e.g. 5000"
          value={amountRupees}
          onChangeText={setAmountRupees}
          keyboardType="numeric"
        />

        {/* Payment Method */}
        <Text style={styles.fieldLabel}>Payment Method</Text>
        <View style={styles.typeRow}>
          <Button
            title="UPI"
            variant={paymentMethod === 'upi' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('upi')}
            style={{ flex: 1, marginRight: 4 }}
          />
          <Button
            title="Bank Transfer"
            variant={paymentMethod === 'bank_transfer' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('bank_transfer')}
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
            label={paymentMethod === 'upi' ? 'UPI Transaction ID *' : 'Bank Reference / UTR *'}
            placeholder="Enter payment reference number"
            value={transactionReference}
            onChangeText={setTransactionReference}
          />
        )}

        <Input
          label="Notes (Optional)"
          placeholder="e.g. Festival advance, weekly salary settlement"
          value={notes}
          onChangeText={setNotes}
        />

        <Button
          title="Confirm & Record Payment"
          onPress={handleSubmit}
          loading={paymentMutation.isPending}
          size="lg"
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 20, paddingBottom: 140 },
  errorBox: {
    backgroundColor: THEME.colors.errorBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.error,
  },
  errorText: { color: THEME.colors.error, fontSize: 13 },
  fieldLabel: { fontSize: 14, fontWeight: '500', color: THEME.colors.primaryText, marginVertical: 8 },
  balanceCard: { padding: 12, backgroundColor: THEME.colors.softBlueSurface, marginBottom: 12 },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 },
  balanceLabel: { fontSize: 12, color: THEME.colors.primaryNavy },
  balanceVal: { fontSize: 13, fontWeight: '700' },
  typeRow: { flexDirection: 'row', marginBottom: 12 },
});
