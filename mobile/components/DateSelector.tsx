import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { THEME } from '../src/constants/theme';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X } from 'lucide-react-native';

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
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );

  useEffect(() => {
    setBaseDate(new Date(selectedDate));
  }, [selectedDate]);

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
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    onSelectDate(today);
  };

  const openCalendar = () => {
    setCalendarMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    setShowCalendarModal(true);
  };

  const getMonthGrid = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  };

  const handlePickCalendarDate = (date: Date) => {
    setBaseDate(date);
    onSelectDate(date);
    setShowCalendarModal(false);
  };

  const monthName = baseDate.toLocaleString('default', { month: 'short', year: 'numeric' });
  const modalMonthTitle = calendarMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  const calendarCells = getMonthGrid();

  return (
    <View style={styles.container}>
      {showMonthNavigation && (
        <View style={styles.headerRow}>
          <View style={styles.leftActions}>
            <TouchableOpacity
              style={styles.todayButton}
              onPress={handleJumpToday}
              activeOpacity={0.7}
            >
              <CalendarIcon size={12} color={THEME.colors.primaryBlue} style={{ marginRight: 4 }} />
              <Text style={styles.todayButtonText}>Today</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pickDateButton}
              onPress={openCalendar}
              activeOpacity={0.7}
            >
              <CalendarIcon size={12} color={THEME.colors.primaryNavy} style={{ marginRight: 4 }} />
              <Text style={styles.pickDateText}>Pick Date</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.navGroup}>
            <TouchableOpacity onPress={handlePrevWeek} style={styles.arrowButton}>
              <ChevronLeft size={16} color={THEME.colors.primaryNavy} />
            </TouchableOpacity>

            <TouchableOpacity onPress={openCalendar} activeOpacity={0.7}>
              <Text style={styles.monthTitle}>{monthName}</Text>
            </TouchableOpacity>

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

      {/* Full Month Calendar Picker Modal */}
      <Modal
        visible={showCalendarModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCalendarModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity
                onPress={() => setShowCalendarModal(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={20} color={THEME.colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalMonthNav}>
              <TouchableOpacity
                style={styles.modalNavBtn}
                onPress={() =>
                  setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))
                }
              >
                <ChevronLeft size={18} color={THEME.colors.primaryNavy} />
              </TouchableOpacity>

              <Text style={styles.modalMonthLabel}>{modalMonthTitle}</Text>

              <TouchableOpacity
                style={styles.modalNavBtn}
                onPress={() =>
                  setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))
                }
              >
                <ChevronRight size={18} color={THEME.colors.primaryNavy} />
              </TouchableOpacity>
            </View>

            <View style={styles.weekHeaderRow}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <Text key={d} style={styles.weekHeaderText}>
                  {d}
                </Text>
              ))}
            </View>

            <View style={styles.calendarGrid}>
              {calendarCells.map((cellDate, i) => {
                if (!cellDate) {
                  return <View key={i} style={styles.calendarCell} />;
                }
                const selected = isSameDay(cellDate, selectedDate);
                const today = isToday(cellDate);
                return (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.calendarCell,
                      selected && styles.calendarCellSelected,
                      !selected && today && styles.calendarCellToday,
                    ]}
                    onPress={() => handlePickCalendarDate(cellDate)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.calendarCellText,
                        selected && styles.calendarCellTextSelected,
                        !selected && today && { color: THEME.colors.primaryBlue, fontWeight: '800' },
                      ]}
                    >
                      {cellDate.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.modalTodayBtn}
              onPress={() => {
                handlePickCalendarDate(new Date());
              }}
            >
              <Text style={styles.modalTodayBtnText}>Jump to Today</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  pickDateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  pickDateText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.colors.primaryNavy,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 32, 51, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: THEME.colors.white,
    borderRadius: 20,
    padding: 18,
    ...THEME.shadows.floating,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  modalMonthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalNavBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: THEME.colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalMonthLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekHeaderText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.secondaryText,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginVertical: 1,
  },
  calendarCellSelected: {
    backgroundColor: THEME.colors.primaryBlue,
  },
  calendarCellToday: {
    borderWidth: 1.5,
    borderColor: THEME.colors.secondaryBlue,
    backgroundColor: THEME.colors.lightBlue,
  },
  calendarCellText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.primaryText,
  },
  calendarCellTextSelected: {
    color: THEME.colors.white,
    fontWeight: '800',
  },
  modalTodayBtn: {
    marginTop: 12,
    backgroundColor: THEME.colors.lightBlue,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalTodayBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
});
