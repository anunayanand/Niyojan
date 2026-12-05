export type PaymentMethod = 'Bank Transfer' | 'UPI' | 'Cash';

export interface DemoWorkerTransaction {
  id: string;
  workerId: string;
  type: 'salary' | 'advance';
  amount: number;
  date: string;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
}

export interface DemoExpense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  projectId: string;
  method: PaymentMethod;
  notes?: string;
}
