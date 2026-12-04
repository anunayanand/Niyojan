import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Platform } from 'react-native';

export * from './pdfFormatters';

export interface ExportPdfOptions {
  html: string;
  fileName: string;
  shareTitle?: string;
  orientation?: 'portrait' | 'landscape';
}

/**
 * Generates and shares or prints the PDF file using Expo Print and Sharing.
 */
export async function exportOrSharePdf({
  html,
  fileName,
  shareTitle = 'Share Niyojan PDF',
}: ExportPdfOptions): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      await Print.printAsync({ html });
      return null;
    }

    // Generate PDF file
    const { uri } = await Print.printToFileAsync({
      html,
    });

    const safeName = (fileName || `Niyojan_Report_${Date.now()}.pdf`).replace(/[^a-zA-Z0-9._-]/g, '_');
    let shareUri = uri;

    if (FileSystem.cacheDirectory) {
      const targetUri = `${FileSystem.cacheDirectory}${safeName}`;
      try {
        await FileSystem.copyAsync({ from: uri, to: targetUri });
        shareUri = targetUri;
      } catch {
        shareUri = uri;
      }
    }

    if (await Sharing.isAvailableAsync()) {
      try {
        await Sharing.shareAsync(shareUri, {
          UTI: 'com.adobe.pdf',
          mimeType: 'application/pdf',
          dialogTitle: shareTitle,
        });
        return shareUri;
      } catch (shareErr) {
        console.warn('[PDF] Sharing failed, falling back to Print dialog:', shareErr);
        await Print.printAsync({ html });
        return shareUri;
      }
    } else {
      await Print.printAsync({ html });
      return shareUri;
    }
  } catch (err: any) {
    console.error('[PDF Export Error]', err);
    Alert.alert('PDF Export Error', err?.message || 'Could not export or share PDF document');
    return null;
  }
}
