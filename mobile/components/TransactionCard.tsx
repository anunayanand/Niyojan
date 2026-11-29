import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME, formatINR } from '../src/constants/theme';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Wallet,
  Clock,
  RotateCcw,
} from 'lucide-react-native';

interface TransactionCardProps {
  type: 'worker_payment' | 'advance' | 'company_receipt' | 'expense' | 'reversal' | 'adjustment' | string;
  title: string;
  subtitle?: string;
  date: string | Date;
  amountPaise: number;
  paymentMethod?: string;
  status?: string;
  onPress?: () => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  type,
  title,
  subtitle,
  date,
  amountPaise = 0,
  paymentMethod,
  status,
  onPress,
}) => {
  const isCredit = type === 'company_receipt';
  const isReversal = type === 'reversal';

  const getIconConfig = () => {
    switch (type) {
      case 'company_receipt':
        return {
          icon: <ArrowDownLeft size={18} color={THEME.colors.success} />,
          bg: THEME.colors.successBg,
          amountColor: THEME.colors.success,
          prefix: '+',
        };
      case 'advance':
        return {
          icon: <Clock size={18} color={THEME.colors.warning} />,
          bg: THEME.colors.warningBg,
          amountColor: THEME.colors.warning,
          prefix: '-',
        };
      case 'expense':
        return {
          icon: <Receipt size={18} color={THEME.colors.danger} />,
          bg: THEME.colors.dangerBg,
          amountColor: THEME.colors.danger,
          prefix: '-',
        };
      case 'reversal':
        return {
          icon: <RotateCcw size={18} color="#64748B" />,
          bg: '#F1F5F9',
          amountColor: '#64748B',
          prefix: '',
        };
      default: // worker payment / salary
        return {
          icon: <ArrowUpRight size={18} color={THEME.colors.primaryBlue} />,
          bg: THEME.colors.lightBlue,
          amountColor: THEME.colors.primaryNavy,
          prefix: '-',
        };
    }
  };

  const config = getIconConfig();

  const formattedDate =
    typeof date === 'string'
      ? date.split('T')[0]
      : date instanceof Date
      ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      : '';

  const content = (
    <View style={styles.card}>
      <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
        {config.icon}
      </View>

      <View style={styles.infoCol}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.subRow}>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle} •{' '}
            </Text>
          ) : null}
          <Text style={styles.date}>{formattedDate}</Text>
          {paymentMethod ? (
            <View style={styles.methodChip}>
              <Text style={styles.methodText}>{paymentMethod.toUpperCase()}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.amountCol}>
        <Text style={[styles.amount, { color: config.amountColor }]} numberOfLines={1}>
          {config.prefix}
          {formatINR(amountPaise)}
        </Text>
        {status ? <Text style={styles.statusText}>{status}</Text> : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: 12,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    ...THEME.shadows.subtle,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoCol: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginBottom: 3,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  subtitle: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
  },
  date: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
  },
  methodChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  methodText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  amountCol: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  amount: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  statusText: {
    fontSize: 10,
    color: THEME.colors.secondaryText,
    marginTop: 2,
    textTransform: 'capitalize',
  },
});
