export type WorkerStatus = 'active' | 'inactive';

export interface DemoWorker {
  id: string;
  code: string;
  name: string;
  phone: string;
  designation: string;
  baseSalary: number;
  perDayWage: number;
  companyDailyRate: number;
  projectId: string;
  status: WorkerStatus;
  joiningDate: string;
}
