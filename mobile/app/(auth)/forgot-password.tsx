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
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { apiRequest } from '../../src/services/api';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSendRecovery = async () => {
    if (!email.trim()) {
      setErrorMessage('Please enter your administrator email');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      await apiRequest('/auth/forgot-password', {
        method: 'POST',
        requiresAuth: false,
        body: JSON.stringify({ email: email.trim() }),
      });
      setSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to request password recovery');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={THEME.colors.primaryNavy} />
          <Text style={styles.backText}>Back to Login</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <KeyRound size={36} color={THEME.colors.primaryBlue} />
          </View>
          <Text style={styles.title}>Password Recovery</Text>
          <Text style={styles.subtitle}>
            Enter your registered administrator email to receive a secure recovery link.
          </Text>
        </View>

        {submitted ? (
          <View style={styles.successCard}>
            <CheckCircle2 size={48} color={THEME.colors.success} style={{ marginBottom: 12 }} />
            <Text style={styles.successTitle}>Recovery Link Dispatched</Text>
            <Text style={styles.successText}>
              If the email address is registered, a password recovery link has been sent. The link expires in 15 minutes.
            </Text>
            <Button
              title="Enter Reset Token"
              onPress={() => router.push('/(auth)/reset-password')}
              size="md"
              style={{ marginTop: 20, width: '100%' }}
            />
            <Button
              title="Return to Login"
              onPress={() => router.replace('/(auth)/login')}
              variant="outline"
              size="md"
              style={{ marginTop: 10, width: '100%' }}
            />
          </View>
        ) : (
          <View style={styles.card}>
            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <Input
              label="Registered Email"
              placeholder="admin@niyojan.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errorMessage) setErrorMessage('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Button
              title="Send Recovery Link"
              onPress={handleSendRecovery}
              loading={loading}
              size="lg"
              style={{ marginTop: 14 }}
            />
          </View>
        )}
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
  successCard: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.primaryText,
    marginBottom: 8,
  },
  successText: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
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
});
