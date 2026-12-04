import * as LocalAuthentication from 'expo-local-authentication';
import { PinService } from './pinService';

export class BiometricService {
  /**
   * Checks if device hardware supports biometric authentication and has enrolled records.
   */
  static async isHardwareAvailable(): Promise<boolean> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      return hasHardware && isEnrolled;
    } catch (err) {
      console.error('[BiometricService] Availability check failed:', err);
      return false;
    }
  }

  /**
   * Returns biometric types supported by device (Fingerprint, Facial Recognition, Iris).
   */
  static async getSupportedTypes(): Promise<string[]> {
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const labels: string[] = [];
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        labels.push('Face Recognition');
      }
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        labels.push('Fingerprint');
      }
      if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        labels.push('Iris');
      }
      return labels;
    } catch {
      return [];
    }
  }

  /**
   * Prompts native OS biometric authentication modal.
   */
  static async authenticate(promptMessage: string = 'Unlock Niyojan'): Promise<boolean> {
    const isAvailable = await this.isHardwareAvailable();
    if (!isAvailable) return false;

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel: 'Use PIN',
        fallbackLabel: 'Enter PIN',
        disableDeviceFallback: false,
      });

      return result.success;
    } catch (err) {
      console.error('[BiometricService] Authentication error:', err);
      return false;
    }
  }

  /**
   * Enables biometric unlock only after validating hardware support, PIN configuration,
   * and executing an initial live confirmation prompt.
   */
  static async enableBiometricUnlock(): Promise<{ success: boolean; message?: string }> {
    const hasPin = await PinService.hasConfiguredPin();
    if (!hasPin) {
      return {
        success: false,
        message: 'Please configure a security PIN first before enabling biometric unlock.',
      };
    }

    const available = await this.isHardwareAvailable();
    if (!available) {
      return {
        success: false,
        message: 'Biometric authentication is not supported or not enrolled on this device.',
      };
    }

    // Live verification to confirm user identity
    const verified = await this.authenticate('Confirm biometric to enable unlock');
    if (!verified) {
      return {
        success: false,
        message: 'Biometric verification cancelled or failed.',
      };
    }

    await PinService.setBiometricEnabled(true);
    return { success: true };
  }

  /**
   * Disables biometric unlock.
   */
  static async disableBiometricUnlock(): Promise<void> {
    await PinService.setBiometricEnabled(false);
  }
}
