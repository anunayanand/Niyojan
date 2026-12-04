import React, { useState, useEffect } from 'react';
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
import { IDesignation } from '../../src/types';

export default function AddWorkerScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [workerCode, setWorkerCode] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDesignationId, setSelectedDesignationId] = useState('');
  const [companyDailyRateRupees, setCompanyDailyRateRupees] = useState('');
  const [workerDailyWageRupees, setWorkerDailyWageRupees] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch designations to populate defaults
  const { data: designationsData } = useQuery({
    queryKey: ['designations-list'],
    queryFn: () => apiRequest('/designations'),
  });

  const designations: IDesignation[] = designationsData?.data || [];

  // When designation changes, populate default rates
  const handleSelectDesignation = (desId: string) => {
    setSelectedDesignationId(desId);
    const des = designations.find((d) => d._id === desId);
    if (des) {
      setCompanyDailyRateRupees(String(des.defaultCompanyDailyRatePaise / 100));
      setWorkerDailyWageRupees(String(des.defaultWorkerDailyWagePaise / 100));
    }
  };

  useEffect(() => {
    if (designations.length > 0 && !selectedDesignationId) {
      handleSelectDesignation(designations[0]._id);
    }
  }, [designations]);

  const addWorkerMutation = useMutation({
    mutationFn: async () => {
      const companyDailyRatePaise = Math.round(parseFloat(companyDailyRateRupees || '0') * 100);
      const workerDailyWagePaise = Math.round(parseFloat(workerDailyWageRupees || '0') * 100);

      return apiRequest('/workers', {
        method: 'POST',
        body: JSON.stringify({
          workerCode: workerCode.trim().toUpperCase(),
          name: name.trim(),
          phone: phone.trim(),
          designationId: selectedDesignationId,
          companyDailyRatePaise,
          workerDailyWagePaise,
          notes: notes.trim() || undefined,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workers-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      Alert.alert('Success', 'Worker created successfully');
      router.back();
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to create worker');
    },
  });

  const handleSubmit = () => {
    if (!workerCode.trim()) {
      setErrorMessage('Worker code is required');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Worker name is required');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setErrorMessage('A valid 10-digit phone number is required');
      return;
    }
    if (!selectedDesignationId) {
      setErrorMessage('Please select a designation');
      return;
    }

    setErrorMessage('');
    addWorkerMutation.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Add New Worker" subtitle="Register worker & assign rates" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Input
          label="Worker Code"
          placeholder="e.g. W-101"
          value={workerCode}
          onChangeText={setWorkerCode}
          autoCapitalize="characters"
        />

        <Input
          label="Full Name"
          placeholder="Worker's full legal name"
          value={name}
          onChangeText={setName}
        />

        <Input
          label="Phone Number"
          placeholder="10-digit mobile number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        {/* Designation Selection */}
        <Text style={styles.fieldLabel}>Designation</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.desScroll}>
          {designations.map((d) => (
            <Button
              key={d._id}
              title={d.name}
              variant={selectedDesignationId === d._id ? 'primary' : 'secondary'}
              size="sm"
              onPress={() => handleSelectDesignation(d._id)}
              style={styles.desPill}
            />
          ))}
        </ScrollView>

        <View style={styles.ratesRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Input
              label="Company Rate (₹/day)"
              placeholder="e.g. 1200"
              value={companyDailyRateRupees}
              onChangeText={setCompanyDailyRateRupees}
              keyboardType="numeric"
              helperText="Charged to company"
            />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Input
              label="Worker Wage (₹/day)"
              placeholder="e.g. 900"
              value={workerDailyWageRupees}
              onChangeText={setWorkerDailyWageRupees}
              keyboardType="numeric"
              helperText="Paid to worker"
            />
          </View>
        </View>

        <Input
          label="Notes (Optional)"
          placeholder="Special skills, address, ID proof reference"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          style={{ height: 72 }}
        />

        <Button
          title="Create Worker"
          onPress={handleSubmit}
          loading={addWorkerMutation.isPending}
          size="lg"
          style={styles.submitBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 140,
  },
  errorBox: {
    backgroundColor: THEME.colors.errorBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.error,
  },
  errorText: {
    color: THEME.colors.error,
    fontSize: 13,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.colors.primaryText,
    marginTop: 8,
    marginBottom: 8,
  },
  desScroll: {
    marginBottom: 10,
  },
  desPill: {
    marginRight: 8,
  },
  ratesRow: {
    flexDirection: 'row',
  },
  submitBtn: {
    marginTop: 20,
  },
});
