import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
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
  const [showNewDesignation, setShowNewDesignation] = useState(false);
  const [newDesignationName, setNewDesignationName] = useState('');

  // Fetch designations to populate defaults
  const {
    data: designationsData,
    isLoading: isLoadingDesignations,
    isError: isDesignationsError,
    refetch: refetchDesignations,
  } = useQuery({
    queryKey: ['designations-list'],
    queryFn: () => apiRequest('/designations'),
  });

  const designations: IDesignation[] = designationsData?.data || [];

  const createDesignationMutation = useMutation({
    mutationFn: async (desName: string) => {
      const companyDailyRatePaise = Math.max(
        0,
        Math.round((parseFloat(companyDailyRateRupees || '0') || 700) * 100)
      );
      const workerDailyWagePaise = Math.max(
        0,
        Math.round((parseFloat(workerDailyWageRupees || '0') || 550) * 100)
      );
      return apiRequest('/designations', {
        method: 'POST',
        body: JSON.stringify({
          name: desName.trim(),
          defaultCompanyDailyRatePaise: companyDailyRatePaise,
          defaultWorkerDailyWagePaise: workerDailyWagePaise,
        }),
      });
    },
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['designations-list'] });
      const created = res?.data;
      if (created?._id) {
        setSelectedDesignationId(created._id);
      }
      setNewDesignationName('');
      setShowNewDesignation(false);
      setErrorMessage('');
    },
    onError: (err: any) => {
      setErrorMessage(err?.message || 'Failed to create designation');
    },
  });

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
      setErrorMessage('Please select or add a designation');
      return;
    }

    const companyRate = parseFloat(companyDailyRateRupees);
    const workerWage = parseFloat(workerDailyWageRupees);
    if (!Number.isFinite(companyRate) || companyRate < 0) {
      setErrorMessage('Enter a valid Company Rate');
      return;
    }
    if (!Number.isFinite(workerWage) || workerWage < 0) {
      setErrorMessage('Enter a valid Worker Wage');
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
        <View style={styles.desHeaderRow}>
          <Text style={styles.fieldLabel}>Designation</Text>
          <TouchableOpacity onPress={() => setShowNewDesignation((v) => !v)}>
            <Text style={styles.addDesLink}>
              {showNewDesignation ? 'Cancel' : '+ Add Designation'}
            </Text>
          </TouchableOpacity>
        </View>

        {showNewDesignation ? (
          <View style={styles.newDesBox}>
            <Input
              label="New Designation Name"
              placeholder="e.g. Helper, Mason, Welder"
              value={newDesignationName}
              onChangeText={setNewDesignationName}
            />
            <Button
              title="Save Designation"
              size="sm"
              loading={createDesignationMutation.isPending}
              onPress={() => {
                if (!newDesignationName.trim()) {
                  setErrorMessage('Enter a designation name');
                  return;
                }
                createDesignationMutation.mutate(newDesignationName);
              }}
            />
          </View>
        ) : null}

        {isLoadingDesignations ? (
          <View style={styles.desStateRow}>
            <ActivityIndicator size="small" color={THEME.colors.primaryBlue} />
            <Text style={styles.desStateText}>Loading designations...</Text>
          </View>
        ) : isDesignationsError ? (
          <View style={styles.desStateRow}>
            <Text style={styles.desStateText}>Could not load designations.</Text>
            <TouchableOpacity onPress={() => refetchDesignations()}>
              <Text style={styles.addDesLink}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : designations.length === 0 ? (
          <View style={styles.desStateRow}>
            <Text style={styles.desStateText}>
              No designations found. Tap &quot;+ Add Designation&quot; above to create one.
            </Text>
          </View>
        ) : (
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
        )}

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
    paddingBottom: 180,
  },
  desHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  addDesLink: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryBlue,
  },
  newDesBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: THEME.radius.md,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  desStateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingVertical: 8,
  },
  desStateText: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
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
