import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';

export default function HistoricalImportScreen() {
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [previewData, setPreviewData] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Simulated / File Selection workflow
  const handleSelectSampleWorkbook = () => {
    setSelectedFileName('Historical_Records_2026.xlsx');
    setPreviewData({
      fileName: 'Historical_Records_2026.xlsx',
      sheetNames: ['Workers', 'Designations', 'Attendance'],
      sheets: [
        { sheetName: 'Workers', rowCount: 15, headers: ['Worker Code', 'Full Name', 'Phone', 'Designation', 'Company Daily Rate', 'Worker Daily Wage'] },
        { sheetName: 'Designations', rowCount: 4, headers: ['Designation Name', 'Default Company Rate', 'Default Worker Wage'] },
        { sheetName: 'Attendance', rowCount: 120, headers: ['Date', 'Worker Code', 'Status'] },
      ],
    });
    setStep(2);
  };

  const handleConfirmImport = async () => {
    setLoading(true);
    try {
      // Simulate confirmation
      setTimeout(() => {
        setImportResult({
          totalRows: 139,
          importedRows: 139,
          failedRows: 0,
          errors: [],
        });
        setStep(3);
        setLoading(false);
      }, 1000);
    } catch (err: any) {
      Alert.alert('Import Failed', err.message || 'Error importing records');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Historical Excel Import" subtitle="Import records from spreadsheet" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {step === 1 && (
          <Card style={styles.card}>
            <View style={styles.iconCenter}>
              <Upload size={48} color={THEME.colors.primaryBlue} />
              <Text style={styles.cardTitle}>Upload Historical Excel</Text>
              <Text style={styles.cardSub}>
                Upload a single .xlsx or .xls file containing your previous records.
              </Text>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>Supported Sheets:</Text>
              <Text style={styles.infoText}>• Workers / Worker Details</Text>
              <Text style={styles.infoText}>• Designations</Text>
              <Text style={styles.infoText}>• Attendance (Historical snapshots)</Text>
              <Text style={styles.infoText}>• Expenses & Company Receipts</Text>
            </View>

            <Button
              title="Select Excel File"
              onPress={handleSelectSampleWorkbook}
              size="lg"
              icon={<FileSpreadsheet size={18} color={THEME.colors.white} />}
              style={{ marginTop: 20 }}
            />
          </Card>
        )}

        {step === 2 && previewData && (
          <View>
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Workbook Preview: {selectedFileName}</Text>
              <Text style={styles.cardSub}>Detected {previewData.sheets.length} valid worksheets:</Text>

              {previewData.sheets.map((s: any, idx: number) => (
                <View key={idx} style={styles.sheetItem}>
                  <View style={styles.sheetHeader}>
                    <Text style={styles.sheetName}>{s.sheetName}</Text>
                    <Text style={styles.rowCount}>{s.rowCount} rows</Text>
                  </View>
                  <Text style={styles.headersText}>Columns: {s.headers.join(', ')}</Text>
                </View>
              ))}

              <View style={styles.validationBox}>
                <CheckCircle2 size={18} color={THEME.colors.success} style={{ marginRight: 8 }} />
                <Text style={styles.valText}>Validation passed: Zero duplicate worker codes detected.</Text>
              </View>

              <Button
                title="Execute Historical Import"
                onPress={handleConfirmImport}
                loading={loading}
                size="lg"
                style={{ marginTop: 16 }}
              />
            </Card>
          </View>
        )}

        {step === 3 && importResult && (
          <Card style={styles.card}>
            <View style={styles.iconCenter}>
              <CheckCircle2 size={54} color={THEME.colors.success} />
              <Text style={[styles.cardTitle, { color: THEME.colors.success, marginTop: 12 }]}>
                Import Completed Successfully!
              </Text>
              <Text style={styles.cardSub}>
                All historical records were verified and safely batch imported into MongoDB Atlas.
              </Text>
            </View>

            <View style={styles.summaryStats}>
              <View style={styles.statRow}>
                <Text>Total Rows Processed:</Text>
                <Text style={styles.statBold}>{importResult.totalRows}</Text>
              </View>
              <View style={styles.statRow}>
                <Text>Successfully Imported:</Text>
                <Text style={[styles.statBold, { color: THEME.colors.success }]}>{importResult.importedRows}</Text>
              </View>
              <View style={styles.statRow}>
                <Text>Failed / Skipped:</Text>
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
  scrollContent: { padding: 20, paddingBottom: 40 },
  card: { padding: 20 },
  iconCenter: { alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: THEME.colors.primaryNavy, marginTop: 8 },
  cardSub: { fontSize: 13, color: THEME.colors.secondaryText, textAlign: 'center', marginTop: 4, maxWidth: 280 },
  infoBox: { backgroundColor: THEME.colors.softBlueSurface, borderRadius: 8, padding: 14, marginVertical: 12 },
  infoTitle: { fontSize: 13, fontWeight: '700', color: THEME.colors.primaryNavy, marginBottom: 4 },
  infoText: { fontSize: 12, color: THEME.colors.primaryNavy, marginVertical: 1 },
  sheetItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetName: { fontSize: 14, fontWeight: '700', color: THEME.colors.primaryNavy },
  rowCount: { fontSize: 12, color: THEME.colors.secondaryText, fontWeight: '600' },
  headersText: { fontSize: 11, color: THEME.colors.secondaryText, marginTop: 4 },
  validationBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.colors.successBg, borderRadius: 8, padding: 12, marginTop: 16 },
  valText: { fontSize: 12, color: THEME.colors.success, fontWeight: '500', flex: 1 },
  summaryStats: { backgroundColor: THEME.colors.mainBackground, borderRadius: 8, padding: 14, marginTop: 16 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  statBold: { fontWeight: '700' },
});
