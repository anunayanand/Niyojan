import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { AlertCircle, Clock, Fingerprint } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { PinKeypad } from '../../components/PinKeypad';
import { PinService } from '../../src/services/pinService';
import { BiometricService } from '../../src/services/biometricService';
import { useSecurityStore } from '../../src/store/securityStore';

export default function AppLockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    unlockApp,
    isBiometricAvailable,
    isBiometricEnabled,
  } = useSecurityStore();

  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [lockoutRemaining, setLockoutRemaining] = useState(0);
  const [verifying, setVerifying] = useState(false);

  // Shake animation for incorrect attempts
  const shakeOffset = useSharedValue(0);

  // Check lockout status and biometric availability on mount
  useEffect(() => {
    checkLockoutAndBiometrics();
  }, []);

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutRemaining <= 0) return;
    const interval = setInterval(() => {
      setLockoutRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setErrorMessage('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutRemaining]);

  const checkLockoutAndBiometrics = async () => {
    const remaining = await PinService.getLockoutRemainingSeconds();
    if (remaining > 0) {
      setLockoutRemaining(remaining);
      setErrorMessage(`Too many incorrect attempts. Wait ${remaining}s.`);
      return;
    }

    // If biometric is enabled and not locked out, auto-prompt biometric on screen open
    const bioEnabled = await PinService.isBiometricEnabled();
    const bioAvailable = await BiometricService.isHardwareAvailable();
    if (bioEnabled && bioAvailable) {
      triggerBiometricUnlock();
    }
  };

  const triggerBiometricUnlock = async () => {
    const success = await BiometricService.authenticate('Unlock Niyojan');
    if (success) {
      if (!isBiometricEnabled) {
        await PinService.setBiometricEnabled(true).catch(() => {});
      }
      unlockApp();
      router.replace('/(tabs)');
    }
  };

  const triggerShake = () => {
    shakeOffset.value = withSequence(
      withTiming(-12, { duration: 60 }),
      withTiming(12, { duration: 60 }),
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(-4, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
  };

  const handleDigitPress = (digit: string) => {
    if (lockoutRemaining > 0 || verifying) return;
    setErrorMessage('');

    if (pin.length >= 4) return;
    const nextPin = pin + digit;
    setPin(nextPin);

    if (nextPin.length === 4) {
      verifyPinEntry(nextPin);
    }
  };

  const handleBackspace = () => {
    if (lockoutRemaining > 0 || verifying) return;
    setErrorMessage('');
    setPin((prev) => prev.slice(0, -1));
  };

  const verifyPinEntry = async (enteredPin: string) => {
    setVerifying(true);
    try {
      const result = await PinService.verifyPin(enteredPin);

      if (result.success) {
        setPin('');
        unlockApp();
        router.replace('/(tabs)');
      } else {
        triggerShake();
        setPin('');
        if (result.lockoutSeconds && result.lockoutSeconds > 0) {
          setLockoutRemaining(result.lockoutSeconds);
          setErrorMessage(result.message || `Lockout active for ${result.lockoutSeconds}s.`);
        } else {
          setErrorMessage(result.message || 'Incorrect PIN. Please try again.');
        }
      }
    } catch {
      triggerShake();
      setPin('');
      setErrorMessage('Verification failed. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleForgotPin = () => {
    router.push('/(auth)/pin-recovery');
  };

  const animatedShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeOffset.value }],
  }));

  const isLockedOut = lockoutRemaining > 0;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 },
      ]}
    >
      {/* Top Header */}
      <View style={styles.headerArea}>
        <View style={styles.logoShadowWrap}>
          <View style={{ width: 76, height: 76, borderRadius: 20, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          </View>
        </View>

        <Text style={styles.screenHeading}>Welcome back</Text>
        <Text style={styles.screenSubtitle}>
          Enter your 4-digit PIN to continue to Niyojan.
        </Text>
      </View>

      {/* Lockout or Error Status */}
      {isLockedOut ? (
        <View style={styles.lockoutBanner}>
          <Clock size={18} color="#D97706" />
          <Text style={styles.lockoutText}>
            Security delay: Try again in {lockoutRemaining}s
          </Text>
        </View>
      ) : errorMessage ? (
        <Animated.View style={[styles.errorBanner, animatedShakeStyle]}>
          <AlertCircle size={16} color={THEME.colors.danger} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </Animated.View>
      ) : (
        <View style={{ height: 36 }} />
      )}

      {/* PIN Keypad Area with Shake Wrapper */}
      <Animated.View style={[styles.keypadWrapper, animatedShakeStyle]}>
        <PinKeypad
          pin={pin}
          onDigitPress={handleDigitPress}
          onBackspacePress={handleBackspace}
          onBiometricPress={triggerBiometricUnlock}
          showBiometricButton={isBiometricAvailable && !isLockedOut}
          disabled={isLockedOut || verifying}
        />
      </Animated.View>

      {/* Biometric & Forgot PIN Footer */}
      <View style={styles.footerArea}>
        {isBiometricAvailable && !isLockedOut && (
          <TouchableOpacity
            style={styles.biometricPill}
            onPress={triggerBiometricUnlock}
            activeOpacity={0.75}
          >
            <Fingerprint size={16} color={THEME.colors.primaryBlue} style={{ marginRight: 6 }} />
            <Text style={styles.biometricPillText}>Unlock with Biometrics</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.forgotPinButton}
          onPress={handleForgotPin}
          activeOpacity={0.7}
        >
          <Text style={styles.forgotPinText}>Forgot PIN?</Text>
        </TouchableOpacity>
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
  headerArea: {
    alignItems: 'center',
    marginTop: 10,
  },
  logoShadowWrap: {
    marginBottom: 16,
    shadowColor: '#173B70',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  screenHeading: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginBottom: 6,
  },
  screenSubtitle: {
    fontSize: 13.5,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#F8D7DA',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 8,
    alignSelf: 'center',
    maxWidth: 320,
    minHeight: 36,
  },
  errorText: {
    fontSize: 12.5,
    color: THEME.colors.danger,
    fontWeight: '600',
  },
  lockoutBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF8EC',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 8,
    alignSelf: 'center',
    maxWidth: 320,
    minHeight: 36,
  },
  lockoutText: {
    fontSize: 12.5,
    color: '#B45309',
    fontWeight: '700',
  },
  keypadWrapper: {
    alignItems: 'center',
  },
  footerArea: {
    alignItems: 'center',
    paddingBottom: 10,
    gap: 10,
  },
  biometricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  biometricPillText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  forgotPinButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  forgotPinText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
});
