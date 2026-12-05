'use client';

import { create } from 'zustand';
import type { DemoWorker } from '@/types/worker';
import type { DemoProject } from '@/types/project';
import type { DemoAttendanceRecord, AttendanceStatus } from '@/types/attendance';
import type { DemoWorkerTransaction, DemoExpense } from '@/types/finance';
import type { DemoCompanyBilling, DemoCompanyReceipt } from '@/types/company';
import { INITIAL_DEMO_PROJECTS } from '@/data/demo-projects';
import { INITIAL_DEMO_WORKERS } from '@/data/demo-workers';
import { INITIAL_DEMO_ATTENDANCE, DEMO_SAMPLE_DATES } from '@/data/demo-attendance';
import { INITIAL_DEMO_BILLINGS, INITIAL_DEMO_RECEIPTS } from '@/data/demo-companies';
import { INITIAL_DEMO_TRANSACTIONS } from '@/data/demo-transactions';
import { INITIAL_DEMO_EXPENSES } from '@/data/demo-expenses';

interface DemoStoreState {
  projects: DemoProject[];
  workers: DemoWorker[];
  attendance: DemoAttendanceRecord[];
  transactions: DemoWorkerTransaction[];
  billings: DemoCompanyBilling[];
  receipts: DemoCompanyReceipt[];
  expenses: DemoExpense[];
  selectedDate: string;
  selectedProjectId: string;

  setSelectedDate: (date: string) => void;
  setSelectedProjectId: (projectId: string) => void;

  addWorker: (worker: Omit<DemoWorker, 'id' | 'code' | 'joiningDate'>) => void;
  updateWorker: (id: string, updates: Partial<DemoWorker>) => void;

  markAttendance: (workerId: string, date: string, status: AttendanceStatus) => void;

  addWorkerTransaction: (tx: Omit<DemoWorkerTransaction, 'id' | 'date'> & { date?: string }) => void;
  addCompanyReceipt: (receipt: Omit<DemoCompanyReceipt, 'id' | 'date'> & { date?: string }) => void;

  addExpense: (expense: Omit<DemoExpense, 'id'>) => void;
  updateExpense: (id: string, updates: Partial<DemoExpense>) => void;
  deleteExpense: (id: string) => void;

  resetDemo: () => void;
}

export const useDemoStore = create<DemoStoreState>((set) => ({
  projects: INITIAL_DEMO_PROJECTS,
  workers: INITIAL_DEMO_WORKERS,
  attendance: INITIAL_DEMO_ATTENDANCE,
  transactions: INITIAL_DEMO_TRANSACTIONS,
  billings: INITIAL_DEMO_BILLINGS,
  receipts: INITIAL_DEMO_RECEIPTS,
  expenses: INITIAL_DEMO_EXPENSES,
  selectedDate: DEMO_SAMPLE_DATES[DEMO_SAMPLE_DATES.length - 1],
  selectedProjectId: 'all',

  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),

  addWorker: (worker) =>
    set((state) => {
      const nextNum = 101 + state.workers.length;
      const newWorker: DemoWorker = {
        ...worker,
        id: `w-${Date.now()}`,
        code: `W-${nextNum}`,
        joiningDate: '2026-12-05',
      };
      return { workers: [newWorker, ...state.workers] };
    }),

  updateWorker: (id, updates) =>
    set((state) => ({
      workers: state.workers.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    })),

  markAttendance: (workerId, date, status) =>
    set((state) => {
      const existingIndex = state.attendance.findIndex(
        (a) => a.workerId === workerId && a.date === date
      );
      if (existingIndex >= 0) {
        const updated = [...state.attendance];
        updated[existingIndex] = { ...updated[existingIndex], status };
        return { attendance: updated };
      }
      return {
        attendance: [
          ...state.attendance,
          { id: `att-${Date.now()}-${workerId}`, workerId, date, status },
        ],
      };
    }),

  addWorkerTransaction: (tx) =>
    set((state) => ({
      transactions: [
        {
          ...tx,
          id: `tx-${Date.now()}`,
          date: tx.date || state.selectedDate,
        },
        ...state.transactions,
      ],
    })),

  addCompanyReceipt: (receipt) =>
    set((state) => ({
      receipts: [
        {
          ...receipt,
          id: `rcpt-${Date.now()}`,
          date: receipt.date || state.selectedDate,
        },
        ...state.receipts,
      ],
    })),

  addExpense: (expense) =>
    set((state) => ({
      expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...state.expenses],
    })),

  updateExpense: (id, updates) =>
    set((state) => ({
      expenses: state.expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    })),

  deleteExpense: (id) =>
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== id),
    })),

  resetDemo: () =>
    set({
      projects: INITIAL_DEMO_PROJECTS,
      workers: INITIAL_DEMO_WORKERS,
      attendance: INITIAL_DEMO_ATTENDANCE,
      transactions: INITIAL_DEMO_TRANSACTIONS,
      billings: INITIAL_DEMO_BILLINGS,
      receipts: INITIAL_DEMO_RECEIPTS,
      expenses: INITIAL_DEMO_EXPENSES,
      selectedDate: DEMO_SAMPLE_DATES[DEMO_SAMPLE_DATES.length - 1],
      selectedProjectId: 'all',
    }),
}));
