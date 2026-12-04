import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  Info,
  Download,
} from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { getActiveApiBaseUrl, getStoredAccessToken } from '../../src/services/api';

const SHEET_GUIDES = [
  {
    name: 'Designations',
    requiredCols: ['Designation Name *', 'Default Company Rate (INR)', 'Default Worker Wage (INR)', 'Description', 'Status'],
    example: 'Helper | 800.00 | 550.00 | General helper | Active',
  },
  {
    name: 'Worker Details (or Workers)',
    requiredCols: ['Worker Code *', 'Full Name *', 'Phone *', 'Designation', 'Joining Date', 'Company Daily Rate (INR)', 'Worker Daily Wage (INR)', 'Status'],
    example: 'W-101 | Ramesh Kumar | 9876543210 | Helper | 2026-01-10 | 800.00 | 550.00 | Active',
  },
  {
    name: 'Attendance',
    requiredCols: ['Date * (YYYY-MM-DD)', 'Worker Code *', 'Status * (present / half_day / absent)', 'Notes'],
    example: '2026-12-01 | W-101 | present | Full shift',
  },
  {
    name: 'Expenses',
    requiredCols: ['Date (YYYY-MM-DD)', 'Title *', 'Category', 'Amount (INR) *', 'Method (cash/upi/bank_transfer)', 'Paid Status (Paid/Unpaid)', 'Description'],
    example: '2026-12-01 | Site Tea & Snacks | Refreshments | 450.00 | cash | Paid | Morning shift',
  },
];

export default function HistoricalImportScreen() {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedFile, setSelectedFile] = useState<{ uri: string; name: string; mimeType?: string } | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const uploadWorkbook = async (endpoint: string, file: { uri: string; name: string; mimeType?: string }) => {
    const baseUrl = await getActiveApiBaseUrl();
    const token = await getStoredAccessToken();
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    } as any);

    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const json = await response.json();
    if (!response.ok || !json.success) {
      throw new Error(json?.error?.message || 'Upload failed');
    }
    return json.data;
  };

  const handleSelectExcelFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.[0]) return;

      const asset = result.assets[0];
      const fileObj = {
        uri: asset.uri,
        name: asset.name || 'backup.xlsx',
        mimeType: asset.mimeType,
      };
      setSelectedFile(fileObj);
      setLoading(true);

      const preview = await uploadWorkbook('/imports/preview', fileObj);
      setPreviewData(preview);
      setStep(2);
    } catch (err: any) {
      Alert.alert('Preview Failed', err.message || 'Could not read the selected Excel file.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedFile) return;
    setLoading(true);
    try {
      const result = await uploadWorkbook('/imports/confirm', selectedFile);
      setImportResult(result);
      setStep(3);
    } catch (err: any) {
      Alert.alert('Import Failed', err.message || 'Error importing records');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Excel Import & Restore" subtitle="Import backup or historical spreadsheet" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {step === 1 && (
          <>
            <Card style={styles.card}>
              <View style={styles.iconCenter}>
                <Upload size={44} color={THEME.colors.primaryBlue} />
                <Text style={styles.cardTitle}>Upload Excel (.xlsx / .xls)</Text>
                <Text style={styles.cardSub}>
                  Select a Niyojan backup workbook or any Excel file matching the required sheet format below.
                </Text>
              </View>

              <View style={styles.backupTipBox}>
                <Download size={16} color={THEME.colors.primaryBlue} style={{ marginRight: 8, marginTop: 2 }} />
                <Text style={styles.backupTipText}>
                  Tip: Using &ldquo;Export Excel&rdquo; in Reports creates a workbook with these exact sheet names and column headers so you can restore backups anytime.
                </Text>
              </View>

              <Button
                title={loading ? 'Reading Workbook...' : 'Select Excel File'}
                onPress={handleSelectExcelFile}
                loading={loading}
                size="lg"
                icon={<FileSpreadsheet size={18} color={THEME.colors.white} />}
                style={{ marginTop: 12 }}
              />
            </Card>

            {/* Clear Format Guidance */}
            <Card style={[styles.card, { marginTop: 14 }]}>
              <View style={styles.guideHeader}>
                <Info size={18} color={THEME.colors.primaryNavy} style={{ marginRight: 8 }} />
                <Text style={styles.guideTitle}>Required Sheet & Column Format</Text>
              </View>
              <Text style={styles.guideSubtitle}>
                Columns marked with * are mandatory. Row 1 must contain exact column headers.
              </Text>

              {SHEET_GUIDES.map((sheet, idx) => (
                <View key={idx} style={styles.guideSheetBlock}>
                  <Text style={styles.guideSheetName}>Sheet: {sheet.name}</Text>
                  <Text style={styles.guideCols}>
                    Columns: {sheet.requiredCols.join('  •  ')}
                  </Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleLabel}>Example Row 2:</Text>
                    <Text style={styles.exampleText}>{sheet.example}</Text>
                  </View>
                </View>
              ))}
            </Card>
          </>
        )}

        {step === 2 && previewData && (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Workbook Preview: {selectedFile?.name}</Text>
            <Text style={styles.cardSub}>
              Detected {previewData.sheets?.length || 0} worksheets:
            </Text>

            {(previewData.sheets || []).map((s: any, idx: number) => (
              <View key={idx} style={styles.sheetItem}>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetName}>{s.sheetName}</Text>
                  <Text style={styles.rowCount}>{s.rowCount} rows</Text>
                </View>
                <Text style={styles.headersText}>
                  Columns: {(s.headers || []).join(', ') || 'None'}
                </Text>
              </View>
            ))}

            <View style={styles.validationBox}>
              <CheckCircle2 size={18} color={THEME.colors.success} style={{ marginRight: 8 }} />
              <Text style={styles.valText}>
                Ready to import matching sheets (Designations, Worker Details, Attendance, Expenses).
              </Text>
            </View>

            <View style={styles.actionRow}>
              <Button
                title="Choose Another"
                variant="outline"
                onPress={() => setStep(1)}
                disabled={loading}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Confirm Import"
                onPress={handleConfirmImport}
                loading={loading}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        )}

        {step === 3 && importResult && (
          <Card style={styles.card}>
            <View style={styles.iconCenter}>
              <CheckCircle2 size={54} color={THEME.colors.success} />
              <Text style={[styles.cardTitle, { color: THEME.colors.success, marginTop: 12 }]}>
                Import Completed!
              </Text>
              <Text style={styles.cardSub}>
                Records have been verified and saved into your database.
              </Text>
            </View>

            <View style={styles.summaryStats}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Total Rows Processed:</Text>
                <Text style={styles.statBold}>{importResult.totalRows}</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Successfully Imported:</Text>
                <Text style={[styles.statBold, { color: THEME.colors.success }]}>
                  {importResult.importedRows}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Failed / Skipped:</Text>
                <Text style={styles.statBold}>{importResult.failedRows}</Text>
              </View>
            </View>

            <Button
              title="Return to Dashboard"
              onPress={() => router.replace('/(tabs)')}
              size="lg"
              style={{ marginTop: 24 }}
            />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 20, paddingBottom: 140 },
  card: { padding: 20 },
  iconCenter: { alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: THEME.colors.primaryNavy, marginTop: 8 },
  cardSub: { fontSize: 13, color: THEME.colors.secondaryText, textAlign: 'center', marginTop: 4, maxWidth: 300 },
  backupTipBox: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.softBlueSurface,
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  backupTipText: { fontSize: 12, color: THEME.colors.primaryNavy, flex: 1, lineHeight: 17 },
  guideHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  guideTitle: { fontSize: 15, fontWeight: '700', color: THEME.colors.primaryNavy },
  guideSubtitle: { fontSize: 12, color: THEME.colors.secondaryText, marginBottom: 12 },
  guideSheetBlock: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
  },
  guideSheetName: { fontSize: 13.5, fontWeight: '700', color: THEME.colors.primaryBlue, marginBottom: 4 },
  guideCols: { fontSize: 12, color: THEME.colors.primaryText, lineHeight: 18 },
  exampleBox: {
    backgroundColor: '#F8FAFD',
    borderRadius: 8,
    padding: 8,
    marginTop: 6,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  exampleLabel: { fontSize: 10.5, fontWeight: '700', color: THEME.colors.secondaryText, marginBottom: 2 },
  exampleText: { fontSize: 11, color: THEME.colors.primaryNavy },
  sheetItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetName: { fontSize: 14, fontWeight: '700', color: THEME.colors.primaryNavy },
  rowCount: { fontSize: 12, color: THEME.colors.secondaryText, fontWeight: '600' },
  headersText: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 4 },
  validationBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.colors.successBg, borderRadius: 8, padding: 12, marginTop: 16 },
  valText: { fontSize: 12, color: THEME.colors.success, fontWeight: '500', flex: 1 },
  actionRow: { flexDirection: 'row', marginTop: 16 },
  summaryStats: { backgroundColor: THEME.colors.mainBackground, borderRadius: 8, padding: 14, marginTop: 16 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  statLabel: { fontSize: 13, color: THEME.colors.secondaryText },
  statBold: { fontWeight: '700', fontSize: 13, color: THEME.colors.primaryNavy },
});
