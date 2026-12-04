import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Delete, Fingerprint } from 'lucide-react-native';
import { THEME } from '../src/constants/theme';

interface PinKeypadProps {
  pin: string;
  onDigitPress: (digit: string) => void;
  onBackspacePress: () => void;
  onBiometricPress?: () => void;
  showBiometricButton?: boolean;
  disabled?: boolean;
}

const { width } = Dimensions.get('window');
const KEY_SIZE = Math.min(Math.floor((width - 80) / 3), 74);

export const PinKeypad: React.FC<PinKeypadProps> = ({
  pin,
  onDigitPress,
  onBackspacePress,
  onBiometricPress,
  showBiometricButton = false,
  disabled = false,
}) => {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <View style={styles.container}>
      {/* 4 Masked PIN Indicator Dots */}
      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map((index) => {
          const filled = index < pin.length;
          return (
            <View
              key={index}
              style={[
                styles.dot,
                filled ? styles.dotFilled : styles.dotEmpty,
              ]}
            />
          );
        })}
      </View>

      {/* Numeric Keypad Grid */}
      <View style={styles.grid}>
        {/* Rows 1-3 (Digits 1 to 9) */}
        {digits.map((digit) => (
          <TouchableOpacity
            key={digit}
            style={[styles.keyButton, disabled && styles.keyDisabled]}
            activeOpacity={0.6}
            disabled={disabled}
            onPress={() => onDigitPress(digit)}
          >
            <Text style={styles.keyText}>{digit}</Text>
          </TouchableOpacity>
        ))}

        {/* Row 4: Biometric button (or empty spacer), 0, Backspace */}
        <View style={styles.keySlot}>
          {showBiometricButton && onBiometricPress ? (
            <TouchableOpacity
              style={[styles.keyButton, styles.specialKeyButton, disabled && styles.keyDisabled]}
              activeOpacity={0.6}
              disabled={disabled}
              onPress={onBiometricPress}
            >
              <Fingerprint size={28} color={THEME.colors.primaryBlue} />
            </TouchableOpacity>
          ) : (
            <View style={styles.keyPlaceholder} />
          )}
        </View>

        <TouchableOpacity
          style={[styles.keyButton, disabled && styles.keyDisabled]}
          activeOpacity={0.6}
          disabled={disabled}
          onPress={() => onDigitPress('0')}
        >
          <Text style={styles.keyText}>0</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.keyButton, styles.specialKeyButton, disabled && styles.keyDisabled]}
          activeOpacity={0.6}
          disabled={disabled || pin.length === 0}
          onPress={onBackspacePress}
        >
          <Delete
            size={24}
            color={pin.length > 0 ? THEME.colors.primaryNavy : '#CBD5E1'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    gap: 16,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  dotEmpty: {
    backgroundColor: '#E2E8F0',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  dotFilled: {
    backgroundColor: THEME.colors.primaryBlue,
    transform: [{ scale: 1.15 }],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 320,
    gap: 14,
  },
  keySlot: {
    width: KEY_SIZE,
    height: KEY_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPlaceholder: {
    width: KEY_SIZE,
    height: KEY_SIZE,
  },
  keyButton: {
    width: KEY_SIZE,
    height: KEY_SIZE,
    borderRadius: KEY_SIZE / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8EDF5',
    ...THEME.shadows.subtle,
  },
  specialKeyButton: {
    backgroundColor: '#F8FAFD',
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  keyDisabled: {
    opacity: 0.4,
  },
  keyText: {
    fontSize: 26,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
});
