import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, Terminal, KeyRound } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { apiRequest } from '../../src/services/api';

const AUTHORIZED_ADMIN_EMAIL = (
  process.env.EXPO_PUBLIC_AUTHORIZED_ADMIN_EMAIL || 'anunay3882@gmail.com'
).toLowerCase().trim();

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<'request_code' | 'enter_new_password'>('request_code');
  const [email, setEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Step 1: Request password reset link / token from backend
  const handleRequestCode = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setErrorMessage('Please enter your administrator email.');
      return;
    }

    setLoading(true);

    try {
      const res = await apiRequest<{ success: boolean; message: string }>('/auth/forgot-password', {
        method: 'POST',
        requiresAuth: false,
        body: JSON.stringify({ email: cleanEmail }),
      });

      if (res.success) {
        setSuccessMessage('Password recovery request registered! If SMTP is configured, check your email.');
        setStep('enter_new_password');
      } else {
        setErrorMessage(res.message || 'Failed to submit password recovery request.');
      }
    } catch (err: any) {
      console.error('[Forgot Password Error]:', err);
      // Even if email fails, give the user the recovery step and CLI command
      setSuccessMessage('Recovery initiated. Enter the recovery token from email or use CLI reset.');
      setStep('enter_new_password');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset password using token
  const handleResetPassword = async () => {
    setErrorMessage('');
    if (!token.trim()) {
      setErrorMessage('Please enter the recovery token.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await apiRequest<{ success: boolean; message: string }>('/auth/reset-password', {
        method: 'POST',
        requiresAuth: false,
        body: JSON.stringify({ token: token.trim(), newPassword }),
      });

      if (res.success) {
        setSuccessMessage('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          router.replace('/(auth)/login');
        }, 1500);
      } else {
        setErrorMessage(res.message || 'Failed to reset password. Please verify the token.');
      }
    } catch (err: any) {
      console.error('[Reset Password Error]:', err);
      setErrorMessage(err?.message || 'Invalid or expired recovery token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={THEME.colors.primaryNavy} />
          <Text style={styles.backButtonText}>Back to Sign In</Text>
        </TouchableOpacity>

        {/* Header Area */}
        <View style={styles.headerArea}>
          <View style={styles.iconCircle}>
            <KeyRound size={28} color={THEME.colors.primaryBlue} />
          </View>
          <Text style={styles.screenHeading}>Account Recovery</Text>
          <Text style={styles.screenSubtitle}>
            {step === 'request_code'
              ? 'Request a recovery token or reset your password directly via terminal CLI.'
              : 'Enter the recovery token and your new administrator password.'}
          </Text>
        </View>

        {/* Success Banner */}
        {successMessage ? (
          <View style={styles.successBanner}>
            <CheckCircle2 size={18} color={THEME.colors.success} />
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        {/* Error Banner */}
        {errorMessage ? (
          <View style={styles.errorBanner}>
            <AlertCircle size={18} color={THEME.colors.danger} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Form Card */}
        <View style={styles.formCard}>
          {step === 'request_code' ? (
            <>
              <Input
                label="Administrator Email"
                value={email}
                onChangeText={setEmail}
                placeholder={AUTHORIZED_ADMIN_EMAIL || 'anunay3882@gmail.com'}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon={<Mail size={18} color={THEME.colors.secondaryText} />}
              />

              <Button
                title={loading ? 'Sending Request...' : 'Send Recovery Token'}
                onPress={handleRequestCode}
                disabled={loading}
                style={styles.actionButton}
              />
            </>
          ) : (
            <>
              <Input
                label="Recovery Token"
                value={token}
                onChangeText={setToken}
                placeholder="Paste recovery token"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Input
                label="New Password (min 6 characters)"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                secureTextEntry
                autoCapitalize="none"
              />

              <Input
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                secureTextEntry
                autoCapitalize="none"
              />

              <Button
                title={loading ? 'Resetting...' : 'Reset Password & Proceed'}
                onPress={handleResetPassword}
                disabled={loading}
                style={styles.actionButton}
              />
            </>
          )}
        </View>

        {/* CLI Quick Reset Note */}
        <View style={styles.cliCard}>
          <View style={styles.cliHeader}>
            <Terminal size={16} color={THEME.colors.primaryNavy} />
            <Text style={styles.cliTitle}>Direct Terminal Reset (Instant)</Text>
          </View>
          <Text style={styles.cliDesc}>
            As the system administrator, you can reset your password anytime with one command in your backend terminal:
          </Text>
          <View style={styles.codeSnippet}>
            <Text style={styles.codeText}>npm run admin:reset-password -- "YourNewPassword"</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
    backgroundColor: '#F8FAFD',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  screenHeading: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 18,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDFDF5',
    borderWidth: 1,
    borderColor: '#C6F6D5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  successText: {
    fontSize: 12.5,
    color: THEME.colors.success,
    flex: 1,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#F8D7DA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  errorText: {
    fontSize: 12.5,
    color: THEME.colors.danger,
    flex: 1,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.card,
    marginBottom: 20,
  },
  actionButton: {
    marginTop: 8,
    width: '100%',
    backgroundColor: THEME.colors.primaryBlue,
  },
  cliCard: {
    backgroundColor: THEME.colors.lightBlue,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  cliHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  cliTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  cliDesc: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginBottom: 10,
    lineHeight: 17,
  },
  codeSnippet: {
    backgroundColor: '#172033',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  codeText: {
    color: '#A0F0B0',
    fontSize: 11.5,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
