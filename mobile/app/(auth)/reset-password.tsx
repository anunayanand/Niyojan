import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Lock, Eye, EyeOff, ArrowLeft, Check, X } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';

export default function ResetPasswordScreen() {
  const router = useRouter();

  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Password rules validation checklist
  const hasMinLen = newPassword.length >= 10;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = hasMinLen && hasUpper && hasLower && hasNumber && hasSpecial && passwordsMatch;

  const handleResetPassword = async () => {
    if (!token.trim()) {
      setErrorMessage('Please enter the recovery token from your email');
      return;
    }
    if (!isPasswordValid) {
      setErrorMessage('Please meet all password requirements before proceeding');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        requiresAuth: false,
        body: JSON.stringify({
          token: token.trim(),
          newPassword,
        }),
      });

      setSuccessMessage('Password reset successfully! Redirecting to login...');
      setTimeout(() => {
        router.replace('/(auth)/login');
      }, 2000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const renderCheckItem = (label: string, met: boolean) => (
    <View style={styles.checkItem}>
      {met ? <Check size={14} color={THEME.colors.success} /> : <X size={14} color="#94A3B8" />}
      <Text style={[styles.checkText, met ? styles.checkTextMet : null]}>{label}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={THEME.colors.primaryNavy} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Lock size={36} color={THEME.colors.primaryBlue} />
          </View>
          <Text style={styles.title}>Set New Password</Text>
          <Text style={styles.subtitle}>
            Enter the recovery token received in your email and choose a strong password.
          </Text>
        </View>

        <View style={styles.card}>
          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          <Input
            label="Recovery Token"
            placeholder="Paste 15-minute token here"
            value={token}
            onChangeText={(t) => {
              setToken(t);
              if (errorMessage) setErrorMessage('');
            }}
            autoCapitalize="none"
          />

          <Input
            label="New Password"
            placeholder="Minimum 10 characters"
            value={newPassword}
            onChangeText={(t) => {
              setNewPassword(t);
              if (errorMessage) setErrorMessage('');
            }}
            secureTextEntry={!showPassword}
            rightIcon={
              showPassword ? (
                <EyeOff size={20} color={THEME.colors.secondaryText} />
              ) : (
                <Eye size={20} color={THEME.colors.secondaryText} />
              )
            }
            onRightIconPress={() => setShowPassword(!showPassword)}
          />

          <Input
            label="Confirm New Password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              if (errorMessage) setErrorMessage('');
            }}
            secureTextEntry={!showPassword}
          />

          <View style={styles.checklist}>
            <Text style={styles.checkTitle}>Password Requirements:</Text>
            {renderCheckItem('At least 10 characters', hasMinLen)}
            {renderCheckItem('At least one uppercase letter (A-Z)', hasUpper)}
            {renderCheckItem('At least one lowercase letter (a-z)', hasLower)}
            {renderCheckItem('At least one number (0-9)', hasNumber)}
            {renderCheckItem('At least one special character (!@#$%)', hasSpecial)}
            {renderCheckItem('Passwords match', passwordsMatch)}
          </View>

          <Button
            title="Reset Password"
            onPress={handleResetPassword}
            loading={loading}
            disabled={!isPasswordValid || !token.trim()}
            size="lg"
            style={{ marginTop: 14 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  scrollContent: {
    flexGrow: 1,
    padding: THEME.spacing.xl,
    paddingTop: 48,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backText: {
    marginLeft: 8,
    fontSize: 14,
    color: THEME.colors.primaryNavy,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 290,
  },
  card: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  checklist: {
    backgroundColor: THEME.colors.mainBackground,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  checkTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
    marginBottom: 6,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  checkText: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginLeft: 6,
  },
  checkTextMet: {
    color: THEME.colors.success,
    fontWeight: '500',
  },
  errorBox: {
    backgroundColor: THEME.colors.errorBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.error,
  },
  errorText: {
    color: THEME.colors.error,
    fontSize: 13,
  },
  successBox: {
    backgroundColor: THEME.colors.successBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.success,
  },
  successText: {
    color: THEME.colors.success,
    fontSize: 13,
  },
});
