import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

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
    // Generate PDF file
    const { uri } = await Print.printToFileAsync({
      html,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        UTI: '.pdf',
        mimeType: 'application/pdf',
        dialogTitle: shareTitle,
      });
      return uri;
    } else {
      // Fallback to print dialog
      await Print.printAsync({ html });
      return null;
    }
  } catch (err: any) {
    Alert.alert('PDF Export Error', err.message || 'Could not export or share PDF document');
    throw err;
  }
}
