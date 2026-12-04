import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Switch,
  Platform,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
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
  Fingerprint,
  Clock,
  CheckCircle2,
  Camera,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { useAuthStore } from '../../src/store/authStore';
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { PinKeypad } from '../../components/PinKeypad';
import { PinService } from '../../src/services/pinService';
import { BiometricService } from '../../src/services/biometricService';
import { useSecurityStore } from '../../src/store/securityStore';
import { SyncService } from '../../src/services/syncService';

const TIMEOUT_OPTIONS = [
  { label: 'Immediately', seconds: 0 },
  { label: '30s', seconds: 30 },
  { label: '1 min', seconds: 60 },
  { label: '5 min', seconds: 300 },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { admin, avatarUri, logout, updateName, updateAvatar, removeAvatar } = useAuthStore();
  const {
    isBiometricAvailable,
    isBiometricEnabled,
    autoLockTimeoutSeconds,
    refreshSecuritySettings,
    lockApp,
    resetSecurityOnLogout,
  } = useSecurityStore();

  const [syncing, setSyncing] = useState(false);

  // Edit Profile modal state
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editNameInput, setEditNameInput] = useState(admin?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Logout confirmation modal state
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Change PIN modal state
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinChangeStep, setPinChangeStep] = useState<'current' | 'new' | 'confirm'>('current');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    refreshSecuritySettings();
  }, []);

  const handleToggleBiometric = async (value: boolean) => {
    if (value) {
      const res = await BiometricService.enableBiometricUnlock();
      if (!res.success) {
        Alert.alert('Biometric Unavailable', res.message || 'Could not enable biometric unlock.');
      } else {
        await refreshSecuritySettings();
      }
    } else {
      await BiometricService.disableBiometricUnlock();
      await refreshSecuritySettings();
    }
  };

  const handleSelectTimeout = async (seconds: number) => {
    await PinService.setAutoLockTimeoutSeconds(seconds);
    await refreshSecuritySettings();
  };

  const handleLockImmediately = () => {
    lockApp();
    router.replace('/(auth)/app-lock');
  };

  // Change PIN Flow
  const handleDigitPress = async (digit: string) => {
    setPinError('');
    if (pinChangeStep === 'current') {
      if (currentPin.length >= 4) return;
      const next = currentPin + digit;
      setCurrentPin(next);

      if (next.length === 4) {
        // Verify current PIN
        const verifyRes = await PinService.verifyPin(next);
        if (verifyRes.success) {
          setPinChangeStep('new');
        } else {
          setPinError('Current PIN is incorrect.');
          setCurrentPin('');
        }
      }
    } else if (pinChangeStep === 'new') {
      if (newPin.length >= 4) return;
      const next = newPin + digit;
      setNewPin(next);

      if (next.length === 4) {
        setPinChangeStep('confirm');
      }
    } else {
      if (confirmPin.length >= 4) return;
      const next = confirmPin + digit;
      setConfirmPin(next);

      if (next.length === 4) {
        if (newPin !== next) {
          setPinError('New PINs do not match. Please re-enter.');
          setConfirmPin('');
        } else {
          // Save new PIN
          await PinService.savePin(newPin);
          Alert.alert('PIN Updated', 'Your security PIN has been updated successfully!');
          closePinModal();
        }
      }
    }
  };

  const handleBackspace = () => {
    setPinError('');
    if (pinChangeStep === 'current') {
      setCurrentPin((prev) => prev.slice(0, -1));
    } else if (pinChangeStep === 'new') {
      setNewPin((prev) => prev.slice(0, -1));
    } else {
      setConfirmPin((prev) => prev.slice(0, -1));
    }
  };

  const closePinModal = () => {
    setShowPinModal(false);
    setPinChangeStep('current');
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinError('');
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

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Required', 'Please allow photo library access to choose a profile picture.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setSavingProfile(true);
        await updateAvatar(result.assets[0].uri);
      }
    } catch (err: any) {
      Alert.alert('Photo Error', err.message || 'Could not update profile picture');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setSavingProfile(true);
    try {
      await removeAvatar();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveName = async () => {
    if (!editNameInput.trim()) {
      Alert.alert('Invalid Name', 'Please enter your name.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateName(editNameInput.trim());
      setShowEditProfileModal(false);
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update name');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setLoggingOut(true);
    try {
      await resetSecurityOnLogout();
      await logout();
      setShowLogoutModal(false);
      router.replace('/(auth)/login');
    } finally {
      setLoggingOut(false);
    }
  };

  const activeModalPin =
    pinChangeStep === 'current'
      ? currentPin
      : pinChangeStep === 'new'
      ? newPin
      : confirmPin;

  const adminEmail = admin?.email || '';

  return (
    <View style={styles.container}>
      <Header title="Settings & Admin" subtitle="Security & System Management" showBack />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: 140 }]}>
        {/* Administrator Profile Card */}
        <Card style={styles.card}>
          <View style={styles.profileHeader}>
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8} disabled={savingProfile}>
              <View style={styles.avatar}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={{ width: '100%', height: '100%', borderRadius: 28 }} />
                ) : (
                  <User size={28} color={THEME.colors.primaryNavy} />
                )}
              </View>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.name}>{admin?.name || 'Administrator'}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setEditNameInput(admin?.name || '');
                    setShowEditProfileModal(true);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Pencil size={14} color={THEME.colors.primaryBlue} />
                </TouchableOpacity>
              </View>
              <Text style={styles.email}>{adminEmail}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <TouchableOpacity
                  onPress={handlePickAvatar}
                  style={{ backgroundColor: THEME.colors.lightBlue, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.colors.primaryBlue }}>
                    {avatarUri ? 'Change Photo' : 'Add Photo'}
                  </Text>
                </TouchableOpacity>
                {avatarUri && (
                  <TouchableOpacity
                    onPress={handleRemoveAvatar}
                    style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDF2F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}
                  >
                    <Trash2 size={11} color={THEME.colors.danger} style={{ marginRight: 3 }} />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.colors.danger }}>Remove</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </Card>

        {/* Security & App Lock Settings */}
        <Text style={styles.sectionHeader}>Security & App Lock</Text>
        <Card style={styles.card}>
          {/* Change PIN */}
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowPinModal(true)}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconWrap, { backgroundColor: THEME.colors.lightBlue }]}>
                <Lock size={18} color={THEME.colors.primaryBlue} />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Change Security PIN</Text>
                <Text style={styles.settingSub}>Update your 4-digit quick unlock PIN</Text>
              </View>
            </View>
            <Text style={styles.chevron}>→</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Biometric Toggle */}
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#EDF9F3' }]}>
                <Fingerprint size={18} color={THEME.colors.success} />
              </View>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.settingTitle}>Biometric Unlock</Text>
                <Text style={styles.settingSub}>
                  {isBiometricAvailable
                    ? 'Unlock with Fingerprint or Face ID'
                    : 'Not supported on this device'}
                </Text>
              </View>
            </View>
            <Switch
              value={isBiometricEnabled}
              onValueChange={handleToggleBiometric}
              disabled={!isBiometricAvailable}
              trackColor={{ false: '#E2E8F0', true: THEME.colors.primaryBlue }}
              thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
            />
          </View>

          <View style={styles.divider} />

          {/* Auto Lock Timeout */}
          <View style={{ paddingVertical: 6 }}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#FEF8EC' }]}>
                <Clock size={18} color={THEME.colors.warning} />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Auto-Lock on Inactivity</Text>
                <Text style={styles.settingSub}>Lock app when minimized or in background</Text>
              </View>
            </View>

            <View style={styles.timeoutButtonsRow}>
              {TIMEOUT_OPTIONS.map((opt) => {
                const isSelected = autoLockTimeoutSeconds === opt.seconds;
                return (
                  <TouchableOpacity
                    key={opt.seconds}
                    style={[
                      styles.timeoutPill,
                      isSelected && styles.timeoutPillSelected,
                    ]}
                    onPress={() => handleSelectTimeout(opt.seconds)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.timeoutPillText,
                        isSelected && styles.timeoutPillTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          {/* Lock App Now */}
          <Button
            title="Lock Application Now"
            onPress={handleLockImmediately}
            variant="secondary"
            size="sm"
            style={{ marginTop: 6 }}
          />
        </Card>

        {/* Offline & Data Synchronization */}
        <Text style={styles.sectionHeader}>Offline Synchronization</Text>
        <Card style={styles.card}>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconWrap, { backgroundColor: THEME.colors.softBlueSurface }]}>
                <RefreshCw size={18} color={THEME.colors.primaryNavy} />
              </View>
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
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#EDF9F3' }]}>
                <FileSpreadsheet size={18} color={THEME.colors.success} />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingTitle}>Historical Excel Import</Text>
                <Text style={styles.settingSub}>Import previous records from multi-sheet Excel</Text>
              </View>
            </View>
            <Text style={styles.chevron}>→</Text>
          </TouchableOpacity>
        </Card>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
          <LogOut size={20} color={THEME.colors.danger} />
          <Text style={styles.logoutText}>Sign Out of Administrator Account</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Profile Name Modal */}
      <Modal visible={showEditProfileModal} animationType="fade" transparent>
        <View style={[styles.modalOverlay, { justifyContent: 'center', padding: 20 }]}>
          <View style={[styles.modalContent, { borderRadius: 24, paddingBottom: 24, alignItems: 'stretch' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Administrator Name</Text>
              <TouchableOpacity onPress={() => setShowEditProfileModal(false)}>
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>
            <Input
              label="Full Name"
              placeholder="Enter administrator name"
              value={editNameInput}
              onChangeText={setEditNameInput}
              style={{ marginTop: 8 }}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setShowEditProfileModal(false)}
                disabled={savingProfile}
                style={{ flex: 1 }}
              />
              <Button
                title="Save"
                variant="primary"
                onPress={handleSaveName}
                loading={savingProfile}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal visible={showLogoutModal} animationType="fade" transparent>
        <View style={[styles.modalOverlay, { justifyContent: 'center', padding: 20 }]}>
          <View style={[styles.modalContent, { borderRadius: 24, paddingBottom: 24, alignItems: 'stretch' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Confirm Sign Out</Text>
              <TouchableOpacity onPress={() => setShowLogoutModal(false)} disabled={loggingOut}>
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalSub, { textAlign: 'left', marginTop: 4 }]}>
              Signing out will clear local lock credentials and require your administrator password to sign in again.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setShowLogoutModal(false)}
                disabled={loggingOut}
                style={{ flex: 1 }}
              />
              <Button
                title="Sign Out"
                variant="danger"
                onPress={confirmLogout}
                loading={loggingOut}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Change PIN Modal */}
      <Modal visible={showPinModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {pinChangeStep === 'current'
                  ? 'Enter Current PIN'
                  : pinChangeStep === 'new'
                  ? 'Enter New 4-Digit PIN'
                  : 'Confirm New 4-Digit PIN'}
              </Text>
              <TouchableOpacity onPress={closePinModal} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              {pinChangeStep === 'current'
                ? 'Verify your identity by entering your current PIN.'
                : pinChangeStep === 'new'
                ? 'Choose a new 4-digit quick unlock PIN.'
                : 'Repeat your new PIN to confirm.'}
            </Text>

            {pinError ? <Text style={styles.modalError}>{pinError}</Text> : <View style={{ height: 16 }} />}

            <PinKeypad
              pin={activeModalPin}
              onDigitPress={handleDigitPress}
              onBackspacePress={handleBackspace}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 16, paddingBottom: 40 },
  card: { marginBottom: 16, padding: 16 },
  profileHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  name: { fontSize: 16, fontWeight: '700', color: THEME.colors.primaryNavy },
  email: { fontSize: 13, color: THEME.colors.secondaryText, marginTop: 2 },
  role: { fontSize: 11, color: THEME.colors.primaryBlue, fontWeight: '600', marginTop: 4 },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTitle: { fontSize: 14, fontWeight: '600', color: THEME.colors.primaryNavy },
  settingSub: { fontSize: 12, color: THEME.colors.secondaryText, marginTop: 2 },
  chevron: { fontSize: 18, color: '#94A3B8' },
  divider: { height: 1, backgroundColor: THEME.colors.border, marginVertical: 10 },
  timeoutButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  timeoutPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  timeoutPillSelected: {
    backgroundColor: THEME.colors.primaryBlue,
  },
  timeoutPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  timeoutPillTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLabel: { fontSize: 13, color: THEME.colors.secondaryText },
  infoVal: { fontSize: 13, fontWeight: '600', color: THEME.colors.primaryNavy },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F8D7DA',
    marginTop: 8,
    marginBottom: 20,
    gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: THEME.colors.danger },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 32, 51, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  modalSub: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    marginBottom: 10,
  },
  modalError: {
    fontSize: 12.5,
    color: THEME.colors.danger,
    fontWeight: '600',
    marginBottom: 10,
  },
});
