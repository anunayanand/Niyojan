import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  User,
  KeyRound,
  RefreshCw,
  LogOut,
  Shield,
  FileSpreadsheet,
  Info,
  Lock,
  X,
} from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { useAuthStore } from '../../src/store/authStore';
import { SyncService } from '../../src/services/syncService';
import { apiRequest } from '../../src/services/api';

export default function SettingsScreen() {
  const router = useRouter();
  const { admin, logout } = useAuthStore();
  const [syncing, setSyncing] = useState(false);

  // Change PIN modal state
  const [showPinModal, setShowPinModal] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinLoading, setPinLoading] = useState(false);

  const handleChangePin = async () => {
    if (!newPin || newPin.length !== 4) {
      Alert.alert('Invalid PIN', 'New PIN must be exactly 4 digits');
      return;
    }
    setPinLoading(true);
    try {
      await apiRequest('/auth/change-pin', {
        method: 'POST',
        body: JSON.stringify({ currentPin, newPin }),
      });
      Alert.alert('Success', 'Your 4-digit UPI PIN has been updated successfully!');
      setShowPinModal(false);
      setCurrentPin('');
      setNewPin('');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update PIN');
    } finally {
      setPinLoading(false);
    }
  };

  const handleSyncAll = async () => {
    setSyncing(true);
    try {
      const res = await SyncService.syncPendingQueue();
      Alert.alert(
        'Offline Synchronization',
        `Synced: ${res.synced}\nFailed: ${res.failed}\nConflicts: ${res.conflicts}`
      );
    } catch (err: any) {
      Alert.alert('Sync Error', err.message || 'Synchronization failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out of the administrator portal?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Settings & Admin" subtitle="Administrator Configuration" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Administrator Profile Card */}
        <Card style={styles.card}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <User size={28} color={THEME.colors.primaryNavy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{admin?.name || 'Administrator'}</Text>
              <Text style={styles.email}>{admin?.email || 'admin@niyojan.com'}</Text>
              <Text style={styles.role}>Single-Company Administrator</Text>
            </View>
          </View>
        </Card>

        {/* Security & Password */}
        <Text style={styles.sectionHeader}>Security & Privacy</Text>
        <Card style={styles.card}>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowPinModal(true)}
          >
            <View style={styles.settingLeft}>
              <Lock size={20} color={THEME.colors.primaryBlue} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Change UPI PIN</Text>
                <Text style={styles.settingSub}>Update your 4-digit quick unlock PIN</Text>
              </View>
            </View>
            <Text style={styles.chevron}>→</Text>
          </TouchableOpacity>

          <View style={{ height: 1, backgroundColor: THEME.colors.border, marginVertical: 10 }} />

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/settings/change-password')}
          >
            <View style={styles.settingLeft}>
              <KeyRound size={20} color={THEME.colors.primaryNavy} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Change Password</Text>
                <Text style={styles.settingSub}>Update your administrator password</Text>
              </View>
            </View>
            <Text style={styles.chevron}>→</Text>
          </TouchableOpacity>
        </Card>

        {/* Offline & Data Synchronization */}
        <Text style={styles.sectionHeader}>Offline Synchronization</Text>
        <Card style={styles.card}>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <RefreshCw size={20} color={THEME.colors.primaryBlue} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Local Database & Queue</Text>
                <Text style={styles.settingSub}>Sync offline attendance records to cloud</Text>
              </View>
            </View>
          </View>
          <Button
            title="Synchronize Local Queue Now"
            onPress={handleSyncAll}
            loading={syncing}
            variant="secondary"
            size="sm"
            style={{ marginTop: 8 }}
          />
        </Card>

        {/* Data Tools */}
        <Text style={styles.sectionHeader}>Data Management</Text>
        <Card style={styles.card}>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/reports/import')}
          >
            <View style={styles.settingLeft}>
              <FileSpreadsheet size={20} color={THEME.colors.success} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Historical Excel Import</Text>
                <Text style={styles.settingSub}>Import previous records from multi-sheet Excel</Text>
              </View>
            </View>
            <Text style={styles.chevron}>→</Text>
          </TouchableOpacity>
        </Card>

        {/* System Info */}
        <Text style={styles.sectionHeader}>System Information</Text>
        <Card style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Stack Version</Text>
            <Text style={styles.infoVal}>Expo SDK 57 (RN 0.86)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Database Engine</Text>
            <Text style={styles.infoVal}>MongoDB Atlas + Mongoose</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Local SQLite Engine</Text>
            <Text style={styles.infoVal}>Expo SQLite Next</Text>
          </View>
        </Card>

        {/* Sign Out */}
        <Button
          title="Sign Out of Session"
          onPress={handleLogout}
          variant="danger"
          size="lg"
          icon={<LogOut size={18} color={THEME.colors.white} />}
          style={{ marginTop: 24 }}
        />
      </ScrollView>

      {/* Change UPI PIN Modal */}
      <Modal visible={showPinModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Lock size={20} color={THEME.colors.primaryBlue} />
                <Text style={styles.modalTitle}>Change UPI PIN</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPinModal(false)}>
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Update your 4-digit PIN used to quickly unlock the app.
            </Text>

            <Input
              label="Current PIN"
              placeholder="Enter current 4-digit PIN"
              value={currentPin}
              onChangeText={setCurrentPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={{ marginTop: 10 }}
            />

            <Input
              label="New PIN"
              placeholder="Enter new 4-digit PIN"
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={{ marginTop: 10 }}
            />

            <View style={styles.modalBtnRow}>
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                onPress={() => setShowPinModal(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Save PIN"
                size="md"
                loading={pinLoading}
                onPress={handleChangePin}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 16, paddingBottom: 40 },
  card: { padding: 16, marginBottom: 12 },
  profileHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  name: { fontSize: 17, fontWeight: '700', color: THEME.colors.primaryNavy },
  email: { fontSize: 13, color: THEME.colors.secondaryText, marginTop: 2 },
  role: { fontSize: 11, fontWeight: '600', color: THEME.colors.primaryBlue, marginTop: 4 },
  sectionHeader: { fontSize: 14, fontWeight: '700', color: THEME.colors.primaryNavy, marginTop: 12, marginBottom: 8 },
  settingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  settingTitle: { fontSize: 14, fontWeight: '600', color: THEME.colors.primaryText },
  settingSub: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 2 },
  chevron: { fontSize: 18, color: THEME.colors.secondaryText },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  infoLabel: { fontSize: 12, color: THEME.colors.secondaryText },
  infoVal: { fontSize: 12, fontWeight: '600', color: THEME.colors.primaryNavy },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: 22,
    width: '100%',
    maxWidth: 360,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginLeft: 8,
  },
  modalSubtitle: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginBottom: 12,
    lineHeight: 16,
  },
  modalBtnRow: {
    flexDirection: 'row',
    marginTop: 18,
  },
});
