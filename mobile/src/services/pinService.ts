import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const PIN_HASH_KEY = 'niyojan_sec_pin_hash';
const PIN_SALT_KEY = 'niyojan_sec_pin_salt';
const PIN_CONFIGURED_KEY = 'niyojan_sec_pin_configured';
const FAILED_ATTEMPTS_KEY = 'niyojan_sec_failed_attempts';
const LOCKOUT_UNTIL_KEY = 'niyojan_sec_lockout_until';
const BIOMETRIC_ENABLED_KEY = 'niyojan_sec_biometric_enabled';
const AUTOLOCK_TIMEOUT_KEY = 'niyojan_sec_autolock_timeout';

export interface VerifyPinResult {
  success: boolean;
  lockoutSeconds?: number;
  attemptsRemaining?: number;
  message?: string;
}

export class PinService {
  /**
   * Checks whether the administrator has already set up a local security PIN on this device.
   */
  static async hasConfiguredPin(): Promise<boolean> {
    try {
      const configured = await SecureStore.getItemAsync(PIN_CONFIGURED_KEY);
      const hash = await SecureStore.getItemAsync(PIN_HASH_KEY);
      return configured === 'true' && Boolean(hash);
    } catch (err) {
      console.error('[PinService] Error checking PIN configuration:', err);
      return false;
    }
  }

  /**
   * Hashes the 4-digit PIN with a cryptographic salt and saves the verifier in SecureStore.
   */
  static async savePin(pin: string): Promise<boolean> {
    if (!/^\d{4}$/.test(pin)) {
      throw new Error('PIN must be exactly 4 numeric digits.');
    }

    try {
      // Generate a fresh cryptographic salt
      const salt = Crypto.randomUUID();
      const saltedInput = `${salt}:${pin}`;
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        saltedInput
      );

      await SecureStore.setItemAsync(PIN_SALT_KEY, salt);
      await SecureStore.setItemAsync(PIN_HASH_KEY, hash);
      await SecureStore.setItemAsync(PIN_CONFIGURED_KEY, 'true');

      // Reset any lockout state upon setting a fresh PIN
      await SecureStore.deleteItemAsync(FAILED_ATTEMPTS_KEY);
      await SecureStore.deleteItemAsync(LOCKOUT_UNTIL_KEY);

      return true;
    } catch (err) {
      console.error('[PinService] Error saving PIN verifier:', err);
      throw new Error('Failed to securely store PIN verifier on device.');
    }
  }

  /**
   * Verifies the entered PIN against the salted verifier.
   * Enforces progressive delays on consecutive failed attempts.
   */
  static async verifyPin(enteredPin: string): Promise<VerifyPinResult> {
    // 1. Check if currently in a lockout window
    const lockoutSecs = await this.getLockoutRemainingSeconds();
    if (lockoutSecs > 0) {
      return {
        success: false,
        lockoutSeconds: lockoutSecs,
        message: `Too many incorrect attempts. Please wait ${lockoutSecs}s before trying again.`,
      };
    }

    try {
      const salt = await SecureStore.getItemAsync(PIN_SALT_KEY);
      const expectedHash = await SecureStore.getItemAsync(PIN_HASH_KEY);

      if (!salt || !expectedHash) {
        return {
          success: false,
          message: 'No security PIN has been configured on this device.',
        };
      }

      // Hash entered PIN with stored salt
      const enteredHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${salt}:${enteredPin}`
      );

      if (enteredHash === expectedHash) {
        // Successful unlock -> reset attempt counters
        await SecureStore.deleteItemAsync(FAILED_ATTEMPTS_KEY);
        await SecureStore.deleteItemAsync(LOCKOUT_UNTIL_KEY);
        return { success: true };
      }

      // Failed attempt handling
      const currentAttemptsStr = (await SecureStore.getItemAsync(FAILED_ATTEMPTS_KEY)) || '0';
      const failedAttempts = parseInt(currentAttemptsStr, 10) + 1;
      await SecureStore.setItemAsync(FAILED_ATTEMPTS_KEY, failedAttempts.toString());

      // Progressive lockout policy:
      // 1-3 attempts: Normal retry
      // 4 attempts: 30 seconds delay
      // 5 attempts: 60 seconds (1 min) delay
      // 6+ attempts: 300 seconds (5 mins) delay
      let penaltySeconds = 0;
      if (failedAttempts === 4) {
        penaltySeconds = 30;
      } else if (failedAttempts === 5) {
        penaltySeconds = 60;
      } else if (failedAttempts >= 6) {
        penaltySeconds = 300;
      }

      if (penaltySeconds > 0) {
        const lockoutUntil = Date.now() + penaltySeconds * 1000;
        await SecureStore.setItemAsync(LOCKOUT_UNTIL_KEY, lockoutUntil.toString());
        return {
          success: false,
          lockoutSeconds: penaltySeconds,
          message: `Incorrect PIN. Security delay: wait ${penaltySeconds}s or use Clerk account recovery.`,
        };
      }

      const attemptsRemaining = Math.max(0, 4 - failedAttempts);
      return {
        success: false,
        attemptsRemaining,
        message: 'Incorrect PIN. Please try again.',
      };
    } catch (err) {
      console.error('[PinService] Error verifying PIN:', err);
      return {
        success: false,
        message: 'An error occurred while verifying the security PIN.',
      };
    }
  }

  /**
   * Returns remaining lockout seconds if the app is currently in a delay penalty.
   */
  static async getLockoutRemainingSeconds(): Promise<number> {
    try {
      const lockoutStr = await SecureStore.getItemAsync(LOCKOUT_UNTIL_KEY);
      if (!lockoutStr) return 0;

      const lockoutUntil = parseInt(lockoutStr, 10);
      const remainingMs = lockoutUntil - Date.now();
      if (remainingMs <= 0) {
        await SecureStore.deleteItemAsync(LOCKOUT_UNTIL_KEY);
        return 0;
      }
      return Math.ceil(remainingMs / 1000);
    } catch {
      return 0;
    }
  }

  /**
   * Completely invalidates the local security PIN verifier.
   * Required when admin starts "Forgot PIN" recovery or when logging out.
   */
  static async invalidatePin(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(PIN_HASH_KEY);
      await SecureStore.deleteItemAsync(PIN_SALT_KEY);
      await SecureStore.deleteItemAsync(PIN_CONFIGURED_KEY);
      await SecureStore.deleteItemAsync(FAILED_ATTEMPTS_KEY);
      await SecureStore.deleteItemAsync(LOCKOUT_UNTIL_KEY);
    } catch (err) {
      console.error('[PinService] Error invalidating PIN verifier:', err);
    }
  }

  /**
   * Biometric Unlock preference (Enabled/Disabled).
   */
  static async isBiometricEnabled(): Promise<boolean> {
    try {
      const val = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
      return val === 'true';
    } catch {
      return false;
    }
  }

  static async setBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, enabled ? 'true' : 'false');
    } catch (err) {
      console.error('[PinService] Error saving biometric setting:', err);
    }
  }

  /**
   * Auto-lock timeout in seconds:
   * 0 (Immediately), 30 (30 seconds), 60 (1 minute - default), 300 (5 minutes).
   */
  static async getAutoLockTimeoutSeconds(): Promise<number> {
    try {
      const val = await SecureStore.getItemAsync(AUTOLOCK_TIMEOUT_KEY);
      if (!val) return 60; // 1 minute default
      return parseInt(val, 10);
    } catch {
      return 60;
    }
  }

  static async setAutoLockTimeoutSeconds(seconds: number): Promise<void> {
    try {
      await SecureStore.setItemAsync(AUTOLOCK_TIMEOUT_KEY, seconds.toString());
    } catch (err) {
      console.error('[PinService] Error saving auto-lock setting:', err);
    }
  }
}
