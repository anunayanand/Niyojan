import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  SafeAreaView,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ShieldCheck,
  Delete,
  Server,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Lock,
  Info,
  X,
} from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { useAuthStore } from '../../src/store/authStore';
import {
  getActiveApiBaseUrl,
  setCustomApiUrl,
  testServerHealth,
  resolveDefaultApiUrl,
} from '../../src/services/api';

const PIN_LENGTH = 4;

export default function LoginScreen() {
  const router = useRouter();
  const { loginWithPin } = useAuthStore();

  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [adminName, setAdminName] = useState('Administrator');

  // Server connection state
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [apiUrl, setApiUrl] = useState('');
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    ok: boolean;
    message: string;
    dbConnected?: boolean;
  } | null>(null);

  useEffect(() => {
    getActiveApiBaseUrl().then((url) => {
      setApiUrl(url);
      testServerHealth(url).then(setConnectionStatus);
    });
  }, []);

  const handleKeyPress = async (val: string) => {
    if (loading) return;
    if (errorMessage) setErrorMessage('');

    if (pin.length < PIN_LENGTH) {
      const nextPin = pin + val;
      setPin(nextPin);

      // Auto-submit on completing PIN length
      if (nextPin.length === PIN_LENGTH) {
        await submitPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    if (loading) return;
    if (errorMessage) setErrorMessage('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (loading) return;
    setPin('');
    setErrorMessage('');
  };

  const submitPin = async (enteredPin: string) => {
    setLoading(true);
    setErrorMessage('');

    try {
      await loginWithPin(enteredPin);
      router.replace('/(tabs)');
    } catch (err: any) {
      setPin('');
      setErrorMessage(err.message || 'Incorrect PIN. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    try {
      const res = await testServerHealth(apiUrl.trim());
      setConnectionStatus(res);
      if (res.ok) {
        await setCustomApiUrl(apiUrl.trim());
      }
    } finally {
      setTestingConnection(false);
    }
  };

  const handleResetDefaultUrl = async () => {
    const defaultUrl = resolveDefaultApiUrl();
    setApiUrl(defaultUrl);
    await setCustomApiUrl('');
    const res = await testServerHealth(defaultUrl);
    setConnectionStatus(res);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top Header & Connection Pill */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <ShieldCheck size={22} color={THEME.colors.primaryBlue} />
            <Text style={styles.brandText}>Niyojan</Text>
          </View>

          {connectionStatus && (
            <View
              style={[
                styles.statusBadge,
                connectionStatus.ok
                  ? styles.statusBadgeOk
                  : connectionStatus.dbConnected === false
                  ? styles.statusBadgeWarn
                  : styles.statusBadgeErr,
              ]}
            >
              {connectionStatus.ok ? (
                <CheckCircle2 size={11} color={THEME.colors.success} style={{ marginRight: 3 }} />
              ) : (
                <AlertCircle
                  size={11}
                  color={connectionStatus.dbConnected === false ? '#D97706' : THEME.colors.error}
                  style={{ marginRight: 3 }}
                />
              )}
              <Text
                style={[
                  styles.statusBadgeText,
                  {
                    color: connectionStatus.ok
                      ? THEME.colors.success
                      : connectionStatus.dbConnected === false
                      ? '#D97706'
                      : THEME.colors.error,
                  },
                ]}
              >
                {connectionStatus.ok
                  ? 'Online'
                  : connectionStatus.dbConnected === false
                  ? 'DB Pending'
                  : 'Offline'}
              </Text>
            </View>
          )}
        </View>

        {/* Admin Avatar & Greeting */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Lock size={28} color={THEME.colors.primaryBlue} />
          </View>
          <Text style={styles.greetingTitle}>{adminName}</Text>
          <Text style={styles.greetingSubtitle}>Enter 4-Digit UPI PIN to unlock</Text>
        </View>

        {/* 4-Digit PIN Indicator Dots */}
        <View style={styles.pinContainer}>
          <View style={styles.dotsRow}>
            {Array.from({ length: PIN_LENGTH }).map((_, idx) => {
              const isFilled = idx < pin.length;
              const isCurrent = idx === pin.length && !loading;
              return (
                <View
                  key={idx}
                  style={[
                    styles.pinDot,
                    isFilled && styles.pinDotFilled,
                    isCurrent && styles.pinDotCurrent,
                    errorMessage ? styles.pinDotError : null,
                  ]}
                />
              );
            })}
          </View>

          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={THEME.colors.primaryBlue} />
              <Text style={styles.loadingText}>Verifying PIN...</Text>
            </View>
          ) : errorMessage ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : (
            <View style={styles.hintContainer}>
              <Text style={styles.hintText}>Default PIN: 1234</Text>
            </View>
          )}
        </View>

        {/* UPI-Style Numeric Keypad */}
        <View style={styles.keypad}>
          {/* Row 1 */}
          <View style={styles.keyRow}>
            {['1', '2', '3'].map((digit) => (
              <TouchableOpacity
                key={digit}
                style={styles.keyButton}
                activeOpacity={0.6}
                onPress={() => handleKeyPress(digit)}
                disabled={loading}
              >
                <Text style={styles.keyDigitText}>{digit}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Row 2 */}
          <View style={styles.keyRow}>
            {['4', '5', '6'].map((digit) => (
              <TouchableOpacity
                key={digit}
                style={styles.keyButton}
                activeOpacity={0.6}
                onPress={() => handleKeyPress(digit)}
                disabled={loading}
              >
                <Text style={styles.keyDigitText}>{digit}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Row 3 */}
          <View style={styles.keyRow}>
            {['7', '8', '9'].map((digit) => (
              <TouchableOpacity
                key={digit}
                style={styles.keyButton}
                activeOpacity={0.6}
                onPress={() => handleKeyPress(digit)}
                disabled={loading}
              >
                <Text style={styles.keyDigitText}>{digit}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Row 4: Clear, 0, Backspace */}
          <View style={styles.keyRow}>
            <TouchableOpacity
              style={[styles.keyButton, styles.keyButtonAction]}
              activeOpacity={0.6}
              onPress={handleClear}
              disabled={loading || pin.length === 0}
            >
              <Text style={styles.keyActionText}>CLEAR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.keyButton}
              activeOpacity={0.6}
              onPress={() => handleKeyPress('0')}
              disabled={loading}
            >
              <Text style={styles.keyDigitText}>0</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.keyButton, styles.keyButtonAction]}
              activeOpacity={0.6}
              onPress={handleBackspace}
              disabled={loading || pin.length === 0}
            >
              <Delete size={24} color={pin.length > 0 ? THEME.colors.primaryNavy : '#94A3B8'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Actions */}
        <View style={styles.footerRow}>
          <TouchableOpacity onPress={() => setShowForgotModal(true)}>
            <Text style={styles.footerLink}>Forgot PIN?</Text>
          </TouchableOpacity>

          <Text style={styles.footerSeparator}>•</Text>

          <TouchableOpacity onPress={() => setShowServerSettings(!showServerSettings)}>
            <Text style={styles.footerLink}>
              Server: {apiUrl.replace(/^https?:\/\//, '').replace(/\/api\/v1$/, '') || 'Network'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Server Connection Accordion / Bottom Sheet */}
        {showServerSettings && (
          <View style={styles.serverSettingsCard}>
            <View style={styles.serverCardHeader}>
              <Text style={styles.serverCardTitle}>Backend Server Configuration</Text>
              <TouchableOpacity onPress={() => setShowServerSettings(false)}>
                <X size={18} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <Input
              value={apiUrl}
              onChangeText={setApiUrl}
              placeholder="http://192.168.1.X:5000/api/v1"
              autoCapitalize="none"
              autoCorrect={false}
              style={{ fontSize: 13, height: 40 }}
            />

            {connectionStatus && (
              <View
                style={[
                  styles.testResultBox,
                  connectionStatus.ok ? styles.testResultOk : styles.testResultErr,
                ]}
              >
                <Text
                  style={[
                    styles.testResultText,
                    {
                      color: connectionStatus.ok ? THEME.colors.success : THEME.colors.error,
                    },
                  ]}
                >
                  {connectionStatus.message}
                </Text>
              </View>
            )}

            <View style={styles.serverBtnRow}>
              <Button
                title="Test & Save"
                size="sm"
                loading={testingConnection}
                onPress={handleTestConnection}
                style={{ flex: 1, marginRight: 6 }}
              />
              <Button
                title="Auto-Detect IP"
                size="sm"
                variant="outline"
                onPress={handleResetDefaultUrl}
                style={{ flex: 1, marginLeft: 6 }}
              />
            </View>
          </View>
        )}
      </View>

      {/* Forgot PIN Modal */}
      <Modal visible={showForgotModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Info size={24} color={THEME.colors.primaryBlue} />
              <Text style={styles.modalTitle}>Reset Administrator PIN</Text>
            </View>
            <Text style={styles.modalBody}>
              For single-administrator security, your PIN is managed on your server.
              {'\n\n'}
              To reset or change your PIN anytime from your computer terminal, run:
            </Text>
            <View style={styles.codeBox}>
              <Text style={styles.codeText}>npm run admin:set-pin -- 1234</Text>
            </View>
            <Text style={styles.modalBodySecondary}>
              Default setup PIN is: <Text style={{ fontWeight: '700' }}>1234</Text>
            </Text>
            <Button
              title="Got It"
              onPress={() => setShowForgotModal(false)}
              style={{ marginTop: 16 }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.mainBackground,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingTop: 8,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandText: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  statusBadgeOk: {
    backgroundColor: THEME.colors.successBg,
  },
  statusBadgeWarn: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeErr: {
    backgroundColor: THEME.colors.errorBg,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: THEME.colors.softBlueSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  greetingSubtitle: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    marginTop: 4,
  },
  pinContainer: {
    alignItems: 'center',
    marginVertical: 12,
    minHeight: 60,
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  pinDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: THEME.colors.white,
    marginHorizontal: 12,
  },
  pinDotFilled: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
    transform: [{ scale: 1.15 }],
  },
  pinDotCurrent: {
    borderColor: THEME.colors.primaryBlue,
  },
  pinDotError: {
    borderColor: THEME.colors.error,
    backgroundColor: THEME.colors.errorBg,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  loadingText: {
    fontSize: 12,
    color: THEME.colors.primaryBlue,
    fontWeight: '500',
    marginLeft: 6,
  },
  errorContainer: {
    backgroundColor: THEME.colors.errorBg,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 2,
  },
  errorText: {
    fontSize: 12,
    color: THEME.colors.error,
    fontWeight: '600',
  },
  hintContainer: {
    marginTop: 2,
  },
  hintText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  keypad: {
    width: '100%',
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 14,
  },
  keyButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: THEME.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  keyButtonAction: {
    backgroundColor: '#F8FAFC',
    borderColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
  },
  keyDigitText: {
    fontSize: 26,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
  },
  keyActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.secondaryText,
    letterSpacing: 0.5,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
  },
  footerLink: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.primaryBlue,
  },
  footerSeparator: {
    marginHorizontal: 10,
    color: '#CBD5E1',
  },
  serverSettingsCard: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  serverCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  serverCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  testResultBox: {
    padding: 8,
    borderRadius: 6,
    marginVertical: 6,
  },
  testResultOk: {
    backgroundColor: THEME.colors.successBg,
  },
  testResultErr: {
    backgroundColor: THEME.colors.errorBg,
  },
  testResultText: {
    fontSize: 11,
    fontWeight: '500',
  },
  serverBtnRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: 22,
    width: '100%',
    maxWidth: 360,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginLeft: 8,
  },
  modalBody: {
    fontSize: 13,
    color: THEME.colors.primaryText,
    lineHeight: 18,
  },
  codeBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 13,
    color: THEME.colors.primaryBlue,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalBodySecondary: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 4,
  },
});
