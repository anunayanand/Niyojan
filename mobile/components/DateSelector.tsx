import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { THEME } from '../src/constants/theme';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react-native';

interface DateSelectorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  showMonthNavigation?: boolean;
}

export const DateSelector: React.FC<DateSelectorProps> = ({
  selectedDate,
  onSelectDate,
  showMonthNavigation = true,
}) => {
  const [baseDate, setBaseDate] = useState(new Date(selectedDate));

  // Generate 7 days centered or starting around selected/base date
  const getDays = () => {
    const days: Date[] = [];
    const start = new Date(baseDate);
    start.setDate(baseDate.getDate() - 3); // 3 days before, today, 3 days after

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const days = getDays();
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const isToday = (d: Date) => {
    const now = new Date();
    return isSameDay(d, now);
  };

  const handlePrevWeek = () => {
    const prev = new Date(baseDate);
    prev.setDate(prev.getDate() - 7);
    setBaseDate(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 7);
    setBaseDate(next);
  };

  const handleJumpToday = () => {
    const today = new Date();
    setBaseDate(today);
    onSelectDate(today);
  };

  const monthName = baseDate.toLocaleString('default', { month: 'short', year: 'numeric' });

  return (
    <View style={styles.container}>
      {showMonthNavigation && (
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.todayButton}
            onPress={handleJumpToday}
            activeOpacity={0.7}
          >
            <CalendarIcon size={12} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
            <Text style={styles.todayButtonText}>Today</Text>
          </TouchableOpacity>

          <View style={styles.navGroup}>
            <TouchableOpacity onPress={handlePrevWeek} style={styles.arrowButton}>
              <ChevronLeft size={16} color={THEME.colors.primaryNavy} />
            </TouchableOpacity>

            <Text style={styles.monthTitle}>{monthName}</Text>

            <TouchableOpacity onPress={handleNextWeek} style={styles.arrowButton}>
              <ChevronRight size={16} color={THEME.colors.primaryNavy} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.daysRow}>
        {days.map((date, idx) => {
          const selected = isSameDay(date, selectedDate);
          const currentDay = isToday(date);
          const dayInitial = dayNames[date.getDay()];
          const dayNum = date.getDate();

          return (
            <TouchableOpacity
              key={idx}
              style={[
                styles.dayPill,
                selected && styles.dayPillSelected,
                !selected && currentDay && styles.dayPillToday,
              ]}
              onPress={() => onSelectDate(date)}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayInitial, selected && styles.dayInitialSelected]}>
                {dayInitial}
              </Text>
              <Text style={[styles.dayNumber, selected && styles.dayNumberSelected]}>
                {dayNum}
              </Text>
              {currentDay && !selected && <View style={styles.todayDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  todayButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arrowButton: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    height: 60,
    borderRadius: 14,
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    position: 'relative',
    ...THEME.shadows.subtle,
  },
  dayPillSelected: {
    backgroundColor: THEME.colors.primaryBlue,
    borderColor: THEME.colors.primaryBlue,
    ...THEME.shadows.card,
  },
  dayPillToday: {
    borderColor: THEME.colors.secondaryBlue,
  },
  dayInitial: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
    marginBottom: 4,
  },
  dayInitialSelected: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  dayNumberSelected: {
    color: THEME.colors.white,
  },
  todayDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.colors.primaryBlue,
  },
});
