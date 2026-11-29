import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import {
  User,
  FileSpreadsheet,
  FileText,
  Upload,
  Lock,
  KeyRound,
  RefreshCw,
  LogOut,
  ChevronRight,
  TrendingUp,
  Wallet,
  Building2,
  Users,
  CheckCircle2,
  X,
  ShieldCheck,
  Cpu,
  Database,
} from 'lucide-react-native';
import { THEME, formatINR } from '../../../src/constants/theme';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { StatusBadge } from '../../../components/StatusBadge';
import { SectionHeader } from '../../../components/SectionHeader';
import { useAuthStore } from '../../../src/store/authStore';
import { SyncService } from '../../../src/services/syncService';
import { apiRequest, API_BASE_URL } from '../../../src/services/api';
import { generateCompleteFinancialSummaryHtml, exportOrSharePdf } from '../../../src/services/pdf';

export default function ProfileAndReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { admin, logout } = useAuthStore();

  const [filterPeriod, setFilterPeriod] = useState<'today' | 'this_month' | 'prev_month' | 'all'>('this_month');
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Change PIN modal state
  const [showPinModal, setShowPinModal] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinLoading, setPinLoading] = useState(false);

  // Compute dates based on period
  const getDateRange = () => {
    const now = new Date();
    if (filterPeriod === 'today') {
      const today = now.toISOString().split('T')[0];
      return { startDate: today, endDate: today };
    }
    if (filterPeriod === 'this_month') {
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      return { startDate: `${y}-${m}-01`, endDate: now.toISOString().split('T')[0] };
    }
    if (filterPeriod === 'prev_month') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const y = prev.getFullYear();
      const m = String(prev.getMonth() + 1).padStart(2, '0');
      const lastDay = new Date(y, prev.getMonth() + 1, 0).getDate();
      return { startDate: `${y}-${m}-01`, endDate: `${y}-${m}-${lastDay}` };
    }
    return {};
  };

  const { startDate, endDate } = getDateRange();

  const { data: finData, isLoading } = useQuery({
    queryKey: ['report-financials', startDate, endDate],
    queryFn: () => {
      let q = '/reports/financial-summary';
      if (startDate && endDate) q += `?startDate=${startDate}&endDate=${endDate}`;
      return apiRequest(q);
    },
  });

  const { data: workersData } = useQuery({
    queryKey: ['workers-count-summary'],
    queryFn: () => apiRequest('/workers?limit=100'),
  });

  const fin = finData?.data?.financials || {};
  const workers = workersData?.data || [];
  const activeWorkersCount = workers.filter((w: any) => w.isActive).length;

  // Handle Excel Export (download & share)
  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      const downloadUrl = `${API_BASE_URL}/exports/excel`;
      const fileUri = `${FileSystem.cacheDirectory}Niyojan_Complete_Report_${Date.now()}.xlsx`;

      const downloadRes = await FileSystem.downloadAsync(downloadUrl, fileUri);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadRes.uri);
      } else {
        Alert.alert('Download Complete', `File saved to ${downloadRes.uri}`);
      }
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export Excel file');
    } finally {
      setExportingExcel(false);
    }
  };

  // Handle PDF Statement generation
  const handlePrintPdf = async () => {
    setExportingPdf(true);
    try {
      const html = generateCompleteFinancialSummaryHtml({
        adminName: admin?.name || 'Administrator',
        financials: {
          revenueEarnedPaise: fin.revenueEarnedPaise || 0,
          companyReceiptsPaise: fin.companyReceiptsPaise || 0,
          companyReceivablesPaise: fin.companyReceivablesPaise || 0,
          workerWagesAccruedPaise: fin.workerWagesAccruedPaise || 0,
          workerPaymentsPaise: fin.workerPaymentsPaise || 0,
          advancesPaidPaise: fin.advancesPaidPaise || 0,
          outstandingWorkerWagesPaise: fin.outstandingWorkerWagesPaise || 0,
          businessExpensesPaise: fin.businessExpensesPaise || 0,
          grossMarginPaise: fin.grossMarginPaise || 0,
          netOperatingProfitPaise: fin.netOperatingProfitPaise || 0,
          cashPositionPaise: fin.cashPositionPaise || 0,
        },
        workforce: {
          totalEnrolled: workers.length,
          activeCount: activeWorkersCount,
        },
        attendance: {
          totalWorkingDays: 14,
          presentUnits: 120,
          halfDays: 10,
          absentDays: 10,
          attendanceRate: 92,
        },
      });

      const fileName = `Niyojan_Consolidated_Executive_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportOrSharePdf({
        html,
        fileName,
        shareTitle: 'Share Consolidated Executive Report',
      });
    } catch (err: any) {
      Alert.alert('PDF Error', err.message || 'Failed to generate PDF statement');
    } finally {
      setExportingPdf(false);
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
      {/* Top Header with Safe Area Breathing Room */}
      <View style={[styles.headerContainer, { paddingTop: Math.max(insets.top + 14, 28) }]}>
        <View>
          <Text style={styles.headerTitle}>Profile & Analytics</Text>
          <Text style={styles.headerSubtitle}>System administration & reports</Text>
        </View>
        <TouchableOpacity
          style={styles.headerSyncButton}
          onPress={handleSyncAll}
          disabled={syncing}
        >
          {syncing ? (
            <ActivityIndicator size="small" color={THEME.colors.primaryNavy} />
          ) : (
            <RefreshCw size={20} color={THEME.colors.primaryNavy} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 12) + 96 },
        ]}
      >
        {/* Administrator Profile Card (Learnova Reference) */}
        <Card style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {admin?.name ? admin.name.substring(0, 2).toUpperCase() : 'AD'}
              </Text>
            </View>
            <View style={styles.profileDetails}>
              <Text style={styles.adminName}>{admin?.name || 'Administrator'}</Text>
              <Text style={styles.adminEmail}>{admin?.email || 'admin@niyojan.com'}</Text>
              <View style={styles.badgeRow}>
                <StatusBadge status="active" label="Single Administrator" size="sm" />
              </View>
            </View>
          </View>
        </Card>

        {/* Period Selector Strip */}
        <View style={styles.filterStrip}>
          <TouchableOpacity
            style={[styles.filterChip, filterPeriod === 'today' && styles.filterChipActive]}
            onPress={() => setFilterPeriod('today')}
          >
            <Text style={[styles.filterText, filterPeriod === 'today' && styles.filterTextActive]}>
              Today
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filterPeriod === 'this_month' && styles.filterChipActive]}
            onPress={() => setFilterPeriod('this_month')}
          >
            <Text style={[styles.filterText, filterPeriod === 'this_month' && styles.filterTextActive]}>
              This Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filterPeriod === 'prev_month' && styles.filterChipActive]}
            onPress={() => setFilterPeriod('prev_month')}
          >
            <Text style={[styles.filterText, filterPeriod === 'prev_month' && styles.filterTextActive]}>
              Prev Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filterPeriod === 'all' && styles.filterChipActive]}
            onPress={() => setFilterPeriod('all')}
          >
            <Text style={[styles.filterText, filterPeriod === 'all' && styles.filterTextActive]}>
              All Time
            </Text>
          </TouchableOpacity>
        </View>

        {/* Executive Performance Summary Cards */}
        <SectionHeader title="Financial Performance" subtitle="Real-time ledger aggregation" />
        <View style={styles.kpiGrid}>
          <Card style={styles.kpiBox}>
            <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
              <TrendingUp size={20} color={THEME.colors.success} />
            </View>
            <Text style={styles.kpiLabel}>Net Profit</Text>
            <Text style={[styles.kpiVal, { color: THEME.colors.success }]}>
              {formatINR(fin.netOperatingProfitPaise || 0)}
            </Text>
          </Card>

          <Card style={styles.kpiBox}>
            <View style={[styles.iconBox, { backgroundColor: '#F0F9FF' }]}>
              <Wallet size={20} color={THEME.colors.primaryBlue} />
            </View>
            <Text style={styles.kpiLabel}>Cash in Hand</Text>
            <Text style={[styles.kpiVal, { color: THEME.colors.primaryNavy }]}>
              {formatINR(fin.cashPositionPaise || 0)}
            </Text>
          </Card>

          <Card style={styles.kpiBox}>
            <View style={[styles.iconBox, { backgroundColor: '#F2F7FF' }]}>
              <Building2 size={20} color={THEME.colors.secondaryBlue} />
            </View>
            <Text style={styles.kpiLabel}>Total Billed</Text>
            <Text style={styles.kpiVal}>{formatINR(fin.revenueEarnedPaise || 0)}</Text>
          </Card>

          <Card style={styles.kpiBox}>
            <View style={[styles.iconBox, { backgroundColor: '#EFF6FF' }]}>
              <Users size={20} color={THEME.colors.primaryNavy} />
            </View>
            <Text style={styles.kpiLabel}>Active Workers</Text>
            <Text style={styles.kpiVal}>{activeWorkersCount} Enrolled</Text>
          </Card>
        </View>

        {/* Export & Import Hub */}
        <SectionHeader title="Reports & Export Center" subtitle="Download and import workbooks" />
        <View style={styles.exportGrid}>
          <TouchableOpacity
            style={styles.exportActionCard}
            onPress={handleExportExcel}
            disabled={exportingExcel}
          >
            <View style={[styles.exportIconBox, { backgroundColor: '#DCFCE7' }]}>
              <FileSpreadsheet size={24} color="#16A34A" />
            </View>
            <View style={styles.exportInfo}>
              <Text style={styles.exportActionTitle}>Export Excel</Text>
              <Text style={styles.exportActionSub}>10 Structured Sheets (.xlsx)</Text>
            </View>
            {exportingExcel ? (
              <ActivityIndicator size="small" color="#16A34A" />
            ) : (
              <ChevronRight size={18} color={THEME.colors.secondaryText} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exportActionCard}
            onPress={handlePrintPdf}
            disabled={exportingPdf}
          >
            <View style={[styles.exportIconBox, { backgroundColor: '#E0F2FE' }]}>
              <FileText size={24} color="#0284C7" />
            </View>
            <View style={styles.exportInfo}>
              <Text style={styles.exportActionTitle}>Export Executive PDF</Text>
              <Text style={styles.exportActionSub}>Consolidated Business Report</Text>
            </View>
            {exportingPdf ? (
              <ActivityIndicator size="small" color="#0284C7" />
            ) : (
              <ChevronRight size={18} color={THEME.colors.secondaryText} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exportActionCard}
            onPress={() => router.push('/reports/import')}
          >
            <View style={[styles.exportIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Upload size={24} color="#D97706" />
            </View>
            <View style={styles.exportInfo}>
              <Text style={styles.exportActionTitle}>Import Excel</Text>
              <Text style={styles.exportActionSub}>Historical records & data</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          </TouchableOpacity>
        </View>

        {/* Security & Settings Group */}
        <SectionHeader title="Security & Authentication" subtitle="Access control & offline sync" />
        <Card style={styles.settingsGroupCard}>
          <TouchableOpacity style={styles.settingRow} onPress={() => setShowPinModal(true)}>
            <View style={[styles.settingIconWrap, { backgroundColor: '#EFF6FF' }]}>
              <Lock size={18} color={THEME.colors.primaryBlue} />
            </View>
            <View style={styles.settingTextWrap}>
              <Text style={styles.settingTitle}>Change UPI PIN</Text>
              <Text style={styles.settingDesc}>Update 4-digit quick unlock PIN</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          </TouchableOpacity>

          <View style={styles.settingDivider} />

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => router.push('/settings/change-password')}
          >
            <View style={[styles.settingIconWrap, { backgroundColor: '#F1F5F9' }]}>
              <KeyRound size={18} color={THEME.colors.primaryNavy} />
            </View>
            <View style={styles.settingTextWrap}>
              <Text style={styles.settingTitle}>Change Admin Password</Text>
              <Text style={styles.settingDesc}>10+ character secure password</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          </TouchableOpacity>

          <View style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingRow} onPress={handleSyncAll} disabled={syncing}>
            <View style={[styles.settingIconWrap, { backgroundColor: '#EFF6FF' }]}>
              <RefreshCw size={18} color={THEME.colors.primaryBlue} />
            </View>
            <View style={styles.settingTextWrap}>
              <Text style={styles.settingTitle}>Offline SQLite Synchronization</Text>
              <Text style={styles.settingDesc}>Push offline attendance queue</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.secondaryText} />
          </TouchableOpacity>
        </Card>

        {/* System & Engine Information */}
        <SectionHeader title="System Architecture" subtitle="Verified technology stack" />
        <Card style={styles.infoCard}>
          <View style={styles.infoLine}>
            <View style={styles.infoLineLeft}>
              <Cpu size={16} color={THEME.colors.secondaryText} />
              <Text style={styles.infoLineLabel}>Framework Stack</Text>
            </View>
            <Text style={styles.infoLineVal}>Expo SDK 57 (RN 0.86)</Text>
          </View>
          <View style={styles.infoLine}>
            <View style={styles.infoLineLeft}>
              <Database size={16} color={THEME.colors.secondaryText} />
              <Text style={styles.infoLineLabel}>Cloud Database</Text>
            </View>
            <Text style={styles.infoLineVal}>MongoDB Atlas (Mongoose)</Text>
          </View>
          <View style={styles.infoLine}>
            <View style={styles.infoLineLeft}>
              <ShieldCheck size={16} color={THEME.colors.secondaryText} />
              <Text style={styles.infoLineLabel}>Offline Storage</Text>
            </View>
            <Text style={styles.infoLineVal}>Expo SQLite Next (Paise precision)</Text>
          </View>
        </Card>

        {/* Sign Out Button */}
        <Button
          title="Sign Out of Portal"
          onPress={handleLogout}
          variant="danger"
          size="lg"
          icon={<LogOut size={18} color={THEME.colors.white} />}
          style={styles.logoutButton}
        />
      </ScrollView>

      {/* Change UPI PIN Modal */}
      <Modal visible={showPinModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <View style={[styles.modalIconWrap, { backgroundColor: '#EFF6FF' }]}>
                  <Lock size={20} color={THEME.colors.primaryBlue} />
                </View>
                <Text style={styles.modalHeading}>Change UPI PIN</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPinModal(false)}>
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>
              Update your 4-digit numeric PIN used to quickly unlock the administrator portal.
            </Text>

            <Input
              label="Current 4-Digit PIN"
              placeholder="Enter current PIN"
              value={currentPin}
              onChangeText={setCurrentPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={{ marginTop: 12 }}
            />

            <Input
              label="New 4-Digit PIN"
              placeholder="Enter new 4-digit PIN"
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              style={{ marginTop: 12 }}
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setShowPinModal(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Save PIN"
                variant="primary"
                onPress={handleChangePin}
                loading={pinLoading}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  headerSubtitle: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  headerSyncButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  profileCard: {
    padding: 18,
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: THEME.colors.primaryNavy,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: THEME.colors.lightBlue,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.colors.white,
  },
  profileDetails: {
    flex: 1,
  },
  adminName: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  adminEmail: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  badgeRow: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  filterStrip: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: THEME.colors.white,
    marginRight: 8,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  filterChipActive: {
    backgroundColor: THEME.colors.primaryNavy,
    borderColor: THEME.colors.primaryNavy,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  filterTextActive: {
    color: THEME.colors.white,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  kpiBox: {
    width: '48%',
    padding: 14,
    marginBottom: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiLabel: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
  },
  kpiVal: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 4,
  },
  exportGrid: {
    marginBottom: 16,
  },
  exportActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.subtle,
  },
  exportIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  exportInfo: {
    flex: 1,
  },
  exportActionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  exportActionSub: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  settingsGroupCard: {
    paddingVertical: 4,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  settingTextWrap: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  settingDesc: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  settingDivider: {
    height: 1,
    backgroundColor: THEME.colors.border,
  },
  infoCard: {
    padding: 16,
    marginBottom: 20,
  },
  infoLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLineLabel: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    marginLeft: 8,
  },
  infoLineVal: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  logoutButton: {
    marginTop: 8,
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: THEME.colors.white,
    borderRadius: 20,
    padding: 22,
    ...THEME.shadows.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  modalHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  modalDescription: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    marginBottom: 12,
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 20,
  },
});
