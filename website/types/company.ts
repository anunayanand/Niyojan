import type { PaymentMethod } from './finance';

export interface DemoCompanyReceipt {
  id: string;
  billingId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
}

export interface DemoCompanyBilling {
  id: string;
  companyName: string;
  projectId: string;
  billingNumber: string;
  billingAmount: number;
  billingDate: string;
  notes?: string;
}
