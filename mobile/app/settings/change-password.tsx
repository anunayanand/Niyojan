import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Eye, EyeOff, Check, X, ShieldAlert } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { logout } = useAuthStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Password rules validation checklist
  const hasMinLen = newPassword.length >= 10;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const isDifferent = newPassword !== currentPassword && currentPassword.length > 0;
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const isFormValid =
    currentPassword.length > 0 &&
    hasMinLen &&
    hasUpper &&
    hasLower &&
    hasNumber &&
    hasSpecial &&
    isDifferent &&
    passwordsMatch;

  const handleChangePassword = async () => {
    if (!isFormValid) {
      setErrorMessage('Please satisfy all password security requirements');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      await apiRequest('/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      Alert.alert(
        'Password Changed Successfully',
        'All existing sessions have been revoked for your security. Please log in with your new password.',
        [
          {
            text: 'OK',
            onPress: async () => {
              await logout();
            },
          },
        ]
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to change password');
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
      <Header title="Change Password" subtitle="Security & Privacy" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Card style={styles.card}>
          <Input
            label="Current Password *"
            placeholder="Enter your existing password"
            value={currentPassword}
            onChangeText={(t) => {
              setCurrentPassword(t);
              if (errorMessage) setErrorMessage('');
            }}
            secureTextEntry={!showPassword}
          />

          <Input
            label="New Password *"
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
            label="Confirm New Password *"
            placeholder="Re-enter new password"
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
            {renderCheckItem('Different from current password', isDifferent)}
            {renderCheckItem('Passwords match', passwordsMatch)}
          </View>

          <Button
            title="Update Administrator Password"
            onPress={handleChangePassword}
            loading={loading}
            disabled={!isFormValid}
            size="lg"
            style={{ marginTop: 14 }}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.colors.mainBackground },
  scrollContent: { padding: 20, paddingBottom: 140 },
  card: { padding: 18 },
  errorBox: {
    backgroundColor: THEME.colors.errorBg,
    borderRadius: THEME.radius.sm,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: THEME.colors.error,
  },
  errorText: { color: THEME.colors.error, fontSize: 13 },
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
});
