import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { PinService } from '../../src/services/pinService';
import { useSecurityStore } from '../../src/store/securityStore';
import { useAuthStore } from '../../src/store/authStore';

export default function AdminSetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSecurityState } = useSecurityStore();
  const { setupAdmin } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSetup = async () => {
    setErrorMessage('');
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await setupAdmin(cleanName, cleanEmail, password);
      const hasPin = await PinService.hasConfiguredPin();
      if (!hasPin) {
        setSecurityState('PIN_SETUP_REQUIRED');
        router.replace('/(auth)/pin-setup');
      } else {
        setSecurityState('PIN_UNLOCK_REQUIRED');
        router.replace('/(auth)/app-lock');
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Could not create administrator account. Please try again.'
      );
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
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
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

          <Text style={styles.brandTitle}>NIYOJAN</Text>
          <Text style={styles.screenHeading}>Create Administrator Account</Text>
          <Text style={styles.screenSubtitle}>
            First-time setup: configure your own administrator login credentials.
          </Text>
        </View>

        <View style={styles.noticeCard}>
          <ShieldCheck size={18} color={THEME.colors.primaryBlue} />
          <Text style={styles.noticeText}>
            Once created, public registration locks automatically for single-admin security.
          </Text>
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <AlertCircle size={18} color={THEME.colors.danger} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.formCard}>
          <Input
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            autoCapitalize="words"
            leftIcon={<User size={18} color={THEME.colors.secondaryText} />}
          />

          <Input
            label="Administrator Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon={<Mail size={18} color={THEME.colors.secondaryText} />}
          />

          <Input
            label="Password (min 6 characters)"
            value={password}
            onChangeText={setPassword}
            placeholder="Create a password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon={<Lock size={18} color={THEME.colors.secondaryText} />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                {showPassword ? (
                  <EyeOff size={18} color={THEME.colors.secondaryText} />
                ) : (
                  <Eye size={18} color={THEME.colors.secondaryText} />
                )}
              </TouchableOpacity>
            }
          />

          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon={<Lock size={18} color={THEME.colors.secondaryText} />}
          />

          <Button
            title={loading ? 'Creating Account...' : 'Create Account & Continue'}
            onPress={handleSetup}
            loading={loading}
            style={styles.submitButton}
          />
        </View>

        <TouchableOpacity
          style={styles.switchLink}
          onPress={() => router.replace('/(auth)/login')}
          activeOpacity={0.7}
        >
          <Text style={styles.switchLinkText}>Already have an account? Sign In</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: { flex: 1, backgroundColor: '#F8FAFD' },
  scrollContainer: { flexGrow: 1, paddingHorizontal: 20, justifyContent: 'center' },
  headerArea: { alignItems: 'center', marginBottom: 18 },
  logoShadowWrap: {
    marginBottom: 12,
    shadowColor: '#173B70',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 6,
  },
  brandTitle: { fontSize: 18, fontWeight: '800', color: '#173B70', letterSpacing: 2, marginBottom: 4 },
  screenHeading: { fontSize: 22, fontWeight: '800', color: THEME.colors.primaryNavy, marginBottom: 4, textAlign: 'center' },
  screenSubtitle: { fontSize: 13, color: THEME.colors.secondaryText, textAlign: 'center', maxWidth: 300 },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.lightBlue,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  noticeText: { fontSize: 12, fontWeight: '600', color: THEME.colors.primaryBlue, flex: 1 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#F8D7DA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },
  errorText: { fontSize: 12.5, color: THEME.colors.danger, flex: 1, fontWeight: '500' },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.card,
  },
  submitButton: { width: '100%', backgroundColor: THEME.colors.primaryBlue, marginTop: 8 },
  switchLink: { marginTop: 18, alignItems: 'center' },
  switchLinkText: { fontSize: 13, fontWeight: '600', color: THEME.colors.primaryBlue },
});
