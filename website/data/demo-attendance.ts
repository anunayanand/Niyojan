import type { DemoAttendanceRecord } from '@/types/attendance';

export const DEMO_SAMPLE_DATES = [
  '2026-12-01',
  '2026-12-02',
  '2026-12-03',
  '2026-12-04',
  '2026-12-05',
] as const;

export const INITIAL_DEMO_ATTENDANCE: DemoAttendanceRecord[] = [
  // 2026-12-01
  { id: 'att-1', workerId: 'w-1', date: '2026-12-01', status: 'present' },
  { id: 'att-2', workerId: 'w-2', date: '2026-12-01', status: 'present' },
  { id: 'att-3', workerId: 'w-3', date: '2026-12-01', status: 'present' },
  { id: 'att-4', workerId: 'w-4', date: '2026-12-01', status: 'half_day' },
  { id: 'att-5', workerId: 'w-5', date: '2026-12-01', status: 'present' },
  // 2026-12-02
  { id: 'att-6', workerId: 'w-1', date: '2026-12-02', status: 'present' },
  { id: 'att-7', workerId: 'w-2', date: '2026-12-02', status: 'absent' },
  { id: 'att-8', workerId: 'w-3', date: '2026-12-02', status: 'present' },
  { id: 'att-9', workerId: 'w-4', date: '2026-12-02', status: 'present' },
  { id: 'att-10', workerId: 'w-5', date: '2026-12-02', status: 'present' },
  // 2026-12-03
  { id: 'att-11', workerId: 'w-1', date: '2026-12-03', status: 'present' },
  { id: 'att-12', workerId: 'w-2', date: '2026-12-03', status: 'present' },
  { id: 'att-13', workerId: 'w-3', date: '2026-12-03', status: 'present' },
  { id: 'att-14', workerId: 'w-4', date: '2026-12-03', status: 'present' },
  { id: 'att-15', workerId: 'w-5', date: '2026-12-03', status: 'half_day' },
  // 2026-12-04
  { id: 'att-16', workerId: 'w-1', date: '2026-12-04', status: 'present' },
  { id: 'att-17', workerId: 'w-2', date: '2026-12-04', status: 'present' },
  { id: 'att-18', workerId: 'w-3', date: '2026-12-04', status: 'present' },
  { id: 'att-19', workerId: 'w-4', date: '2026-12-04', status: 'absent' },
  { id: 'att-20', workerId: 'w-5', date: '2026-12-04', status: 'present' },
  // 2026-12-05 (Active sample today)
  { id: 'att-21', workerId: 'w-1', date: '2026-12-05', status: 'present' },
  { id: 'att-22', workerId: 'w-2', date: '2026-12-05', status: 'present' },
  { id: 'att-23', workerId: 'w-3', date: '2026-12-05', status: 'present' },
  { id: 'att-24', workerId: 'w-4', date: '2026-12-05', status: 'half_day' },
  { id: 'att-25', workerId: 'w-5', date: '2026-12-05', status: 'absent' },
];
