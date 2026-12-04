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
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';
import { IExpenseCategory } from '../../src/types';

export default function AddExpenseScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [amountRupees, setAmountRupees] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'bank_transfer'>('cash');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch expense categories
  const { data: categoriesData } = useQuery({
    queryKey: ['expense-categories'],
    queryFn: () => apiRequest('/expenses/categories'),
  });

  const categories: IExpenseCategory[] = categoriesData?.data || [];

  const addExpenseMutation = useMutation({
    mutationFn: () => {
      const amountPaise = Math.round(parseFloat(amountRupees || '0') * 100);
      return apiRequest('/expenses', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          categoryId: selectedCategoryId,
          amountPaise,
          paymentMethod,
          description: description.trim() || undefined,
          isPaid: true,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses-summary'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      Alert.alert('Success', 'Expense recorded successfully');
      router.back();
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to record expense');
    },
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      setErrorMessage('Expense title is required');
      return;
    }
    if (!selectedCategoryId) {
      setErrorMessage('Please select a category');
      return;
    }
    const amt = parseFloat(amountRupees);
    if (isNaN(amt) || amt <= 0) {
      setErrorMessage('Please enter a valid amount');
      return;
    }

    setErrorMessage('');
    addExpenseMutation.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Add Expense" subtitle="Record business expense" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Input
          label="Title *"
          placeholder="e.g. Diesel for generator, lunch for site workers"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.fieldLabel}>Category *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {categories.map((c) => (
            <Button
              key={c._id}
              title={c.name}
              variant={selectedCategoryId === c._id ? 'primary' : 'secondary'}
              size="sm"
              onPress={() => setSelectedCategoryId(c._id)}
              style={{ marginRight: 8 }}
            />
          ))}
        </ScrollView>

        <Input
          label="Amount (INR) *"
          placeholder="e.g. 1500"
          value={amountRupees}
          onChangeText={setAmountRupees}
          keyboardType="numeric"
        />

        <Text style={styles.fieldLabel}>Payment Method</Text>
        <View style={styles.typeRow}>
          <Button
            title="Cash"
            variant={paymentMethod === 'cash' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('cash')}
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
            title="Bank Transfer"
            variant={paymentMethod === 'bank_transfer' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setPaymentMethod('bank_transfer')}
            style={{ flex: 1, marginLeft: 4 }}
          />
        </View>

        <Input
          label="Description (Optional)"
          placeholder="Vendor name, invoice number, items purchased"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          style={{ height: 72 }}
        />

        <Button
          title="Save Expense"
          onPress={handleSubmit}
          loading={addExpenseMutation.isPending}
          size="lg"
          style={{ marginTop: 18 }}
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
  fieldLabel: { fontSize: 14, fontWeight: '500', color: THEME.colors.primaryText, marginVertical: 6 },
  typeRow: { flexDirection: 'row', marginBottom: 12 },
});
