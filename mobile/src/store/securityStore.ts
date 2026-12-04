import { create } from 'zustand';
import { PinService } from '../services/pinService';
import { BiometricService } from '../services/biometricService';

export type SecurityState =
  | 'INITIALIZING'
  | 'UNAUTHENTICATED'
  | 'AUTHENTICATING'
  | 'PIN_SETUP_REQUIRED'
  | 'PIN_UNLOCK_REQUIRED'
  | 'AUTHENTICATED'
  | 'PIN_RECOVERY'
  | 'ERROR';

interface SecurityStoreState {
  securityState: SecurityState;
  isLocked: boolean;
  autoLockTimeoutSeconds: number;
  isBiometricAvailable: boolean;
  isBiometricEnabled: boolean;
  lastBackgroundTimestamp: number | null;
  errorMessage: string | null;

  // Actions
  setSecurityState: (state: SecurityState) => void;
  initializeSecurity: (isClerkSignedIn: boolean) => Promise<SecurityState>;
  unlockApp: () => void;
  lockApp: () => void;
  handleAppBackground: () => void;
  handleAppResume: () => Promise<boolean>;
  startForgotPinRecovery: () => Promise<void>;
  completePinSetup: (pin: string) => Promise<boolean>;
  refreshSecuritySettings: () => Promise<void>;
  resetSecurityOnLogout: () => Promise<void>;
}

export const useSecurityStore = create<SecurityStoreState>((set, get) => ({
  securityState: 'INITIALIZING',
  isLocked: true,
  autoLockTimeoutSeconds: 60,
  isBiometricAvailable: false,
  isBiometricEnabled: false,
  lastBackgroundTimestamp: null,
  errorMessage: null,

  setSecurityState: (securityState) => set({ securityState }),

  initializeSecurity: async (isClerkSignedIn: boolean) => {
    try {
      const hasPin = await PinService.hasConfiguredPin();
      const autoLockSec = await PinService.getAutoLockTimeoutSeconds();
      const bioEnabled = await PinService.isBiometricEnabled();
      const bioHardware = await BiometricService.isHardwareAvailable();

      set({
        autoLockTimeoutSeconds: autoLockSec,
        isBiometricEnabled: bioEnabled,
        isBiometricAvailable: bioHardware,
      });

      if (!isClerkSignedIn) {
        set({ securityState: 'UNAUTHENTICATED', isLocked: true });
        return 'UNAUTHENTICATED';
      }

      if (!hasPin) {
        set({ securityState: 'PIN_SETUP_REQUIRED', isLocked: true });
        return 'PIN_SETUP_REQUIRED';
      }

      set({ securityState: 'PIN_UNLOCK_REQUIRED', isLocked: true });
      return 'PIN_UNLOCK_REQUIRED';
    } catch (err: any) {
      console.error('[SecurityStore] Initialization error:', err);
      set({ securityState: 'ERROR', errorMessage: err.message || 'Security initialization failed' });
      return 'ERROR';
    }
  },

  unlockApp: () => {
    set({
      isLocked: false,
      securityState: 'AUTHENTICATED',
      lastBackgroundTimestamp: null,
      errorMessage: null,
    });
  },

  lockApp: () => {
    set({
      isLocked: true,
      securityState: 'PIN_UNLOCK_REQUIRED',
    });
  },

  handleAppBackground: () => {
    set({ lastBackgroundTimestamp: Date.now() });
  },

  handleAppResume: async () => {
    const { lastBackgroundTimestamp, autoLockTimeoutSeconds, securityState, isLocked } = get();

    // Re-evaluate biometric capability on resume
    const bioHardware = await BiometricService.isHardwareAvailable();
    const bioEnabled = await PinService.isBiometricEnabled();
    set({ isBiometricAvailable: bioHardware, isBiometricEnabled: bioEnabled });

    // If already locked or unauthenticated, maintain state
    if (isLocked || securityState !== 'AUTHENTICATED') {
      return true;
    }

    if (!lastBackgroundTimestamp) return false;

    const elapsedSeconds = (Date.now() - lastBackgroundTimestamp) / 1000;
    if (elapsedSeconds >= autoLockTimeoutSeconds) {
      set({
        isLocked: true,
        securityState: 'PIN_UNLOCK_REQUIRED',
        lastBackgroundTimestamp: null,
      });
      return true;
    }

    set({ lastBackgroundTimestamp: null });
    return false;
  },

  startForgotPinRecovery: async () => {
    // 1. Invalidate old PIN verifier completely
    await PinService.invalidatePin();
    set({
      isLocked: true,
      securityState: 'PIN_RECOVERY',
      lastBackgroundTimestamp: null,
    });
  },

  completePinSetup: async (pin: string) => {
    try {
      await PinService.savePin(pin);
      set({
        isLocked: false,
        securityState: 'AUTHENTICATED',
      });
      return true;
    } catch (err: any) {
      console.error('[SecurityStore] Complete PIN setup failed:', err);
      return false;
    }
  },

  refreshSecuritySettings: async () => {
    const autoLockSec = await PinService.getAutoLockTimeoutSeconds();
    const bioEnabled = await PinService.isBiometricEnabled();
    const bioHardware = await BiometricService.isHardwareAvailable();
    set({
      autoLockTimeoutSeconds: autoLockSec,
      isBiometricEnabled: bioEnabled,
      isBiometricAvailable: bioHardware,
    });
  },

  resetSecurityOnLogout: async () => {
    await PinService.invalidatePin();
    set({
      isLocked: true,
      securityState: 'UNAUTHENTICATED',
      lastBackgroundTimestamp: null,
      errorMessage: null,
    });
  },
}));
