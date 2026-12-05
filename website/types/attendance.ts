export type AttendanceStatus = 'present' | 'absent' | 'half_day' | 'weekly_off';

export interface DemoAttendanceRecord {
  id: string;
  workerId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  overtimeHours?: number;
  notes?: string;
}
