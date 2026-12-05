import React, { useState, useEffect } from 'react';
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
import { ShieldCheck, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { PinService } from '../../src/services/pinService';
import { apiRequest } from '../../src/services/api';
import { useSecurityStore } from '../../src/store/securityStore';
import { useAuthStore } from '../../src/store/authStore';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSecurityState } = useSecurityStore();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    let mounted = true;
    apiRequest<{ success: boolean; data: { needsSetup: boolean } }>('/auth/setup-status', {
      requiresAuth: false,
    })
      .then((res) => {
        if (mounted && res.success && res.data?.needsSetup) {
          setNeedsSetup(true);
          router.replace('/(auth)/setup' as any);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleSignIn = async () => {
    setErrorMessage('');
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setErrorMessage('Please enter your administrator email.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      await login(cleanEmail, password);
      await proceedPostLogin();
    } catch (err: any) {
      console.error('[Login Error]:', err);
      setErrorMessage(
        err?.message || 'Authentication failed. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const proceedPostLogin = async () => {
    const hasPin = await PinService.hasConfiguredPin();
    if (!hasPin) {
      setSecurityState('PIN_SETUP_REQUIRED');
      router.replace('/(auth)/pin-setup');
    } else {
      setSecurityState('PIN_UNLOCK_REQUIRED');
      router.replace('/(auth)/app-lock');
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
        {/* Header with Niyojan Logo */}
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
          <Text style={styles.screenHeading}>Administrator Sign In</Text>
          <Text style={styles.screenSubtitle}>
            Self-contained secure administrator authentication for workforce management.
          </Text>
        </View>

        {/* Authorized Admin Notice */}
        <View style={styles.authorizedNoticeCard}>
          <ShieldCheck size={18} color={THEME.colors.primaryBlue} />
          <Text style={styles.authorizedNoticeText}>
            Single Administrator Instance • Protected by Niyojan Security
          </Text>
        </View>

        {/* Error message */}
        {errorMessage ? (
          <View style={styles.errorBanner}>
            <AlertCircle size={18} color={THEME.colors.danger} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Form Inputs */}
        <View style={styles.formCard}>
          {/* Email Input */}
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

          {/* Password Input with Show/Hide toggle */}
          <View style={styles.passwordWrapper}>
            <Input
              label="Master Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your administrator password"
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
          </View>

          {/* Forgot Password link */}
          <TouchableOpacity
            style={styles.forgotPasswordLink}
            onPress={() => router.push('/(auth)/forgot-password')}
            activeOpacity={0.7}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Sign In Button */}
          <Button
            title={loading ? 'Signing In...' : 'Sign In'}
            onPress={handleSignIn}
            loading={loading}
            style={styles.signInButton}
          />
        </View>

        {/* Security Footer Note */}
        <View style={styles.footerInfo}>
          {needsSetup && (
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/setup' as any)}
              style={{ marginBottom: 12 }}
              activeOpacity={0.7}
            >
              <Text style={styles.forgotPasswordText}>
                First-time setup? Create Administrator Account
              </Text>
            </TouchableOpacity>
          )}
          <Text style={styles.footerNote}>
            Once authenticated, your 4-digit PIN will quickly unlock Niyojan without re-entering your password.
          </Text>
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
    justifyContent: 'center',
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoShadowWrap: {
    marginBottom: 12,
    shadowColor: '#173B70',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 6,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#173B70',
    letterSpacing: 2,
    marginBottom: 4,
  },
  screenHeading: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    maxWidth: 290,
  },
  authorizedNoticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.lightBlue,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  authorizedNoticeText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.primaryBlue,
    flex: 1,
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
  },
  passwordWrapper: {
    marginTop: 4,
  },
  forgotPasswordLink: {
    alignSelf: 'flex-end',
    marginTop: 6,
    marginBottom: 18,
  },
  forgotPasswordText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryBlue,
  },
  signInButton: {
    width: '100%',
    backgroundColor: THEME.colors.primaryBlue,
  },
  footerInfo: {
    marginTop: 20,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  footerNote: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    lineHeight: 17,
  },
});
