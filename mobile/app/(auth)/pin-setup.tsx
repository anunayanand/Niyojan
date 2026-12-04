import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { PinKeypad } from '../../components/PinKeypad';
import { useSecurityStore } from '../../src/store/securityStore';

export default function PinSetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { completePinSetup } = useSecurityStore();

  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [createdPin, setCreatedPin] = useState('');
  const [confirmedPin, setConfirmedPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const activePin = step === 'create' ? createdPin : confirmedPin;

  const handleDigitPress = (digit: string) => {
    setErrorMessage('');
    if (activePin.length >= 4) return;

    const nextPin = activePin + digit;

    if (step === 'create') {
      setCreatedPin(nextPin);
      if (nextPin.length === 4) {
        // Automatically advance to confirmation step after small delay
        setTimeout(() => {
          setStep('confirm');
        }, 200);
      }
    } else {
      setConfirmedPin(nextPin);
      if (nextPin.length === 4) {
        verifyAndSave(createdPin, nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setErrorMessage('');
    if (step === 'create') {
      setCreatedPin((prev) => prev.slice(0, -1));
    } else {
      setConfirmedPin((prev) => prev.slice(0, -1));
    }
  };

  const handleBackToCreate = () => {
    setConfirmedPin('');
    setCreatedPin('');
    setErrorMessage('');
    setStep('create');
  };

  const verifyAndSave = async (initialPin: string, reenteredPin: string) => {
    if (initialPin !== reenteredPin) {
      setErrorMessage('PINs do not match. Please re-enter your confirmation PIN.');
      setConfirmedPin('');
      return;
    }

    setLoading(true);

    try {
      const success = await completePinSetup(initialPin);
      if (success) {
        setIsSuccess(true);
        setTimeout(() => {
          router.replace('/(tabs)');
        }, 600);
      } else {
        setErrorMessage('Failed to save security PIN. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to securely store PIN on this device.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
      ]}
    >
      {/* Top Header / Back Button if in Confirm step */}
      <View style={styles.topBar}>
        {step === 'confirm' ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackToCreate}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ArrowLeft size={20} color={THEME.colors.primaryNavy} />
            <Text style={styles.backButtonText}>Re-enter PIN</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ height: 32 }} />
        )}
      </View>

      {/* Title & Guidance */}
      <View style={styles.headerArea}>
        <View style={styles.iconCircle}>
          {isSuccess ? (
            <CheckCircle2 size={32} color={THEME.colors.success} />
          ) : (
            <Shield size={32} color={THEME.colors.primaryBlue} />
          )}
        </View>

        <Text style={styles.screenTitle}>
          {isSuccess
            ? 'PIN Created Successfully!'
            : step === 'create'
            ? 'Secure your Niyojan'
            : 'Confirm your PIN'}
        </Text>

        <Text style={styles.screenSubtitle}>
          {isSuccess
            ? 'Your local app lock is now active and protecting your data.'
            : step === 'create'
            ? 'Create a 4-digit PIN to quickly unlock your app.'
            : 'Enter your PIN again to make sure everything is correct.'}
        </Text>
      </View>

      {/* Error Message */}
      {errorMessage ? (
        <View style={styles.errorBanner}>
          <AlertCircle size={16} color={THEME.colors.danger} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {/* Loading Indicator */}
      {loading ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator size="large" color={THEME.colors.primaryBlue} />
          <Text style={styles.loadingText}>Encrypting & Saving Security PIN...</Text>
        </View>
      ) : (
        /* Reusable Keypad with Indicator Dots */
        <View style={styles.keypadContainer}>
          <PinKeypad
            pin={activePin}
            onDigitPress={handleDigitPress}
            onBackspacePress={handleBackspace}
            disabled={isSuccess || loading}
          />
        </View>
      )}

      {/* Security Info */}
      <View style={styles.footerArea}>
        <Text style={styles.footerNote}>
          Your PIN is securely salted and stored in hardware-backed storage on this device only.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFD',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  topBar: {
    minHeight: 36,
    justifyContent: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  headerArea: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginBottom: 6,
    textAlign: 'center',
  },
  screenSubtitle: {
    fontSize: 14,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    maxWidth: 290,
    lineHeight: 19,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#F8D7DA',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
    alignSelf: 'center',
    maxWidth: 320,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 12.5,
    color: THEME.colors.danger,
    fontWeight: '500',
    flex: 1,
  },
  loadingArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
  },
  keypadContainer: {
    alignItems: 'center',
  },
  footerArea: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  footerNote: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    lineHeight: 16,
  },
});
