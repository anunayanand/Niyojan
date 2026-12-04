import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShieldAlert, ArrowLeft, Check } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Button } from '../../components/Button';
import { useSecurityStore } from '../../src/store/securityStore';
import { useAuthStore } from '../../src/store/authStore';

export default function PinRecoveryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { resetSecurityOnLogout } = useSecurityStore();
  const { logout } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleProceedToReauth = async () => {
    setLoading(true);
    try {
      // 1. Invalidate previous local PIN verifier & reset security state to UNAUTHENTICATED
      await resetSecurityOnLogout();

      // 2. Sign out of current session to force fresh master password entry
      await logout();

      // 3. Route to Login
      router.replace('/(auth)/login');
    } catch (err) {
      console.error('[PinRecovery] Error initiating recovery:', err);
      router.replace('/(auth)/login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
      ]}
    >
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <ArrowLeft size={20} color={THEME.colors.primaryNavy} />
        <Text style={styles.backButtonText}>Back to App Lock</Text>
      </TouchableOpacity>

      {/* Content Area */}
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <ShieldAlert size={36} color={THEME.colors.primaryBlue} />
        </View>

        <Text style={styles.title}>Forgot Security PIN?</Text>
        <Text style={styles.subtitle}>
          To protect workforce wage ledgers and financial balances, resetting your PIN requires fresh administrator reauthentication.
        </Text>

        {/* Security Policy Bullet Points */}
        <View style={styles.policyCard}>
          <View style={styles.policyRow}>
            <View style={styles.bulletCheck}>
              <Check size={14} color={THEME.colors.primaryBlue} />
            </View>
            <Text style={styles.policyText}>
              Your current local PIN will be permanently invalidated.
            </Text>
          </View>

          <View style={styles.policyRow}>
            <View style={styles.bulletCheck}>
              <Check size={14} color={THEME.colors.primaryBlue} />
            </View>
            <Text style={styles.policyText}>
              You must re-verify your identity with your Master Administrator password.
            </Text>
          </View>

          <View style={styles.policyRow}>
            <View style={styles.bulletCheck}>
              <Check size={14} color={THEME.colors.primaryBlue} />
            </View>
            <Text style={styles.policyText}>
              You will then configure a fresh 4-digit security PIN.
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonArea}>
        <Button
          title={loading ? 'Preparing Reauthentication...' : 'Reauthenticate with Master Password'}
          onPress={handleProceedToReauth}
          disabled={loading}
          style={styles.primaryButton}
        />

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Cancel & Try PIN Again</Text>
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 6,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  policyCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 14,
    ...THEME.shadows.subtle,
  },
  policyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  bulletCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  policyText: {
    fontSize: 13,
    color: THEME.colors.primaryNavy,
    flex: 1,
    lineHeight: 18,
    fontWeight: '500',
  },
  buttonArea: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: THEME.colors.primaryBlue,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
});
