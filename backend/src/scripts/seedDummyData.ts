import { connectDB, disconnectDB } from '../utils/db';
import {
  Admin,
  Designation,
  Worker,
  Attendance,
  WorkerTransaction,
  BillingPeriod,
  CompanyPayment,
  PaymentAllocation,
  ExpenseCategory,
  Expense,
} from '../models';
import { hashPassword } from '../utils/auth';
import { config } from '../config';
import {
  ATTENDANCE_STATUS,
  WORKER_TRANSACTION_TYPES,
  PAYMENT_METHODS,
  BILLING_STATUSES,
  DEFAULT_EXPENSE_CATEGORIES,
} from '../constants';
import { DateTime } from 'luxon';

async function seedDummyData() {
  try {
    console.log('[Seed Dummy] Connecting to MongoDB...');
    await connectDB();

    // 1. Ensure Administrator exists and has PIN 1234
    let admin = await Admin.findOne({ role: 'admin' });
    const defaultPin = '1234';
    const pinHash = await hashPassword(defaultPin);
    const passwordHash = await hashPassword(config.admin.initialPassword || 'SecureAdminPassword123!');

    if (!admin) {
      console.log('[Seed Dummy] Creating initial administrator...');
      admin = await Admin.create({
        name: config.admin.name || 'Administrator',
        email: config.admin.email || 'admin@niyojan.com',
        passwordHash,
        pinHash,
        role: 'admin',
        isActive: true,
      });
      console.log(`[Seed Dummy] Admin created: ${admin.email} (PIN: 1234)`);
    } else {
      admin.pinHash = pinHash;
      await admin.save();
      console.log(`[Seed Dummy] Verified admin: ${admin.email} (PIN updated to 1234)`);
    }

    const adminId = admin._id;

    // 2. Clear existing demo business records (keep admin)
    console.log('[Seed Dummy] Clearing previous demo data...');
    await Promise.all([
      Designation.deleteMany({}),
      Worker.deleteMany({}),
      Attendance.deleteMany({}),
      WorkerTransaction.deleteMany({}),
      BillingPeriod.deleteMany({}),
      CompanyPayment.deleteMany({}),
      PaymentAllocation.deleteMany({}),
      ExpenseCategory.deleteMany({}),
      Expense.deleteMany({}),
    ]);

    // 3. Seed Expense Categories
    console.log('[Seed Dummy] Seeding expense categories...');
    const categoriesMap: Record<string, any> = {};
    for (const catName of DEFAULT_EXPENSE_CATEGORIES) {
      const cat = await ExpenseCategory.create({
        name: catName,
        isDefault: true,
      });
      categoriesMap[catName] = cat._id;
    }

    // 4. Seed Designations (5 trade roles)
    console.log('[Seed Dummy] Seeding designations...');
    const designationsData = [
      {
        name: 'Site Supervisor',
        defaultCompanyDailyRatePaise: 160000, // ₹1,600 / day
        defaultWorkerDailyWagePaise: 110000,  // ₹1,100 / day
        description: 'Site management, coordination, daily workforce reporting',
      },
      {
        name: 'Senior Electrician',
        defaultCompanyDailyRatePaise: 135000, // ₹1,350 / day
        defaultWorkerDailyWagePaise: 95000,   // ₹950 / day
        description: 'Wiring, conduit fitting, power distribution, panels',
      },
      {
        name: 'Master Mason',
        defaultCompanyDailyRatePaise: 120000, // ₹1,200 / day
        defaultWorkerDailyWagePaise: 85000,   // ₹850 / day
        description: 'Brickwork, concrete casting, plastering, tiling',
      },
      {
        name: 'Framing Carpenter',
        defaultCompanyDailyRatePaise: 125000, // ₹1,250 / day
        defaultWorkerDailyWagePaise: 90000,   // ₹900 / day
        description: 'Shuttering, formwork, door framing, wood detailing',
      },
      {
        name: 'General Site Labor',
        defaultCompanyDailyRatePaise: 90000,  // ₹900 / day
        defaultWorkerDailyWagePaise: 65000,   // ₹650 / day
        description: 'Material handling, mixing, excavation support, site cleaning',
      },
    ];

    const designations = await Designation.insertMany(designationsData);
    const desMap = new Map(designations.map((d) => [d.name, d]));

    // 5. Seed 10 Active Workers
    console.log('[Seed Dummy] Seeding workers...');
    const workersData = [
      {
        workerCode: 'W-101',
        name: 'Rajesh Sharma',
        phone: '9810123456',
        designation: 'Site Supervisor',
        joiningDaysAgo: 60,
      },
      {
        workerCode: 'W-102',
        name: 'Manoj Kumar',
        phone: '9820234567',
        designation: 'Senior Electrician',
        joiningDaysAgo: 50,
      },
      {
        workerCode: 'W-103',
        name: 'Suresh Verma',
        phone: '9830345678',
        designation: 'Senior Electrician',
        joiningDaysAgo: 45,
      },
      {
        workerCode: 'W-104',
        name: 'Amit Singh',
        phone: '9840456789',
        designation: 'Master Mason',
        joiningDaysAgo: 40,
      },
      {
        workerCode: 'W-105',
        name: 'Vikram Yadav',
        phone: '9850567890',
        designation: 'Master Mason',
        joiningDaysAgo: 35,
      },
      {
        workerCode: 'W-106',
        name: 'Deepak Gupta',
        phone: '9860678901',
        designation: 'Framing Carpenter',
        joiningDaysAgo: 30,
      },
      {
        workerCode: 'W-107',
        name: 'Ravi Shankar',
        phone: '9870789012',
        designation: 'Framing Carpenter',
        joiningDaysAgo: 30,
      },
      {
        workerCode: 'W-108',
        name: 'Anil Chauhan',
        phone: '9880890123',
        designation: 'General Site Labor',
        joiningDaysAgo: 25,
      },
      {
        workerCode: 'W-109',
        name: 'Sunil Rawat',
        phone: '9890901234',
        designation: 'General Site Labor',
        joiningDaysAgo: 20,
      },
      {
        workerCode: 'W-110',
        name: 'Sanjay Maurya',
        phone: '9801012345',
        designation: 'General Site Labor',
        joiningDaysAgo: 20,
      },
    ];

    const createdWorkers = [];
    const now = DateTime.now();

    for (const w of workersData) {
      const des = desMap.get(w.designation)!;
      const worker = await Worker.create({
        workerCode: w.workerCode,
        name: w.name,
        phone: w.phone,
        designationId: des._id,
        joiningDate: now.minus({ days: w.joiningDaysAgo }).toJSDate(),
        companyDailyRatePaise: des.defaultCompanyDailyRatePaise,
        workerDailyWagePaise: des.defaultWorkerDailyWagePaise,
        isActive: true,
      });
      createdWorkers.push(worker);
    }

    // 6. Seed Attendance for the last 14 days (up to and including today)
    console.log('[Seed Dummy] Generating 14 days of attendance records...');
    const attendanceRecords = [];

    for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
      const dateStr = now.minus({ days: dayOffset }).toISODate()!;
      const dayOfWeek = now.minus({ days: dayOffset }).weekday; // 1 = Monday, 7 = Sunday

      for (let i = 0; i < createdWorkers.length; i++) {
        const worker = createdWorkers[i];

        // Sunday is off for most, or half-day
        let status: (typeof ATTENDANCE_STATUS)[keyof typeof ATTENDANCE_STATUS] = ATTENDANCE_STATUS.PRESENT;
        let fraction = 1.0;

        if (dayOfWeek === 7) {
          // Sunday
          if (i === 0) {
            // Supervisor on duty half day
            status = ATTENDANCE_STATUS.HALF_DAY;
            fraction = 0.5;
          } else {
            status = ATTENDANCE_STATUS.ABSENT;
            fraction = 0.0;
          }
        } else {
          // Weekdays: occasional half-day or absent
          const rand = (i * 7 + dayOffset * 13) % 20;
          if (rand === 0) {
            status = ATTENDANCE_STATUS.ABSENT;
            fraction = 0.0;
          } else if (rand === 1 || rand === 2) {
            status = ATTENDANCE_STATUS.HALF_DAY;
            fraction = 0.5;
          }
        }

        const companyAmountPaise = Math.round(worker.companyDailyRatePaise * fraction);
        const workerWagePaise = Math.round(worker.workerDailyWagePaise * fraction);

        attendanceRecords.push({
          workerId: worker._id,
          date: dateStr,
          status,
          attendanceFraction: fraction,
          companyRateSnapshotPaise: worker.companyDailyRatePaise,
          workerWageSnapshotPaise: worker.workerDailyWagePaise,
          companyAmountPaise,
          workerWagePaise,
          notes: status === ATTENDANCE_STATUS.HALF_DAY ? 'First half duty completed' : undefined,
          createdBy: adminId,
        });
      }
    }

    await Attendance.insertMany(attendanceRecords);
    console.log(`[Seed Dummy] Seeded ${attendanceRecords.length} attendance records.`);

    // 7. Seed Worker Transactions (Salary payments & Advances)
    console.log('[Seed Dummy] Seeding worker wage payouts and advances...');
    const workerTransactions = [
      // Salary payouts
      {
        workerId: createdWorkers[0]._id, // Rajesh Sharma
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 800000, // ₹8,000
        paymentDate: now.minus({ days: 4 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.BANK_TRANSFER,
        transactionReference: 'NEFT/SBIN0029182/W101',
        notes: 'Mid-month wage disbursement',
        createdBy: adminId,
      },
      {
        workerId: createdWorkers[1]._id, // Manoj Kumar
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 650000, // ₹6,500
        paymentDate: now.minus({ days: 5 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.UPI,
        transactionReference: 'UPI/294810294812',
        notes: 'Partial payment',
        createdBy: adminId,
      },
      {
        workerId: createdWorkers[3]._id, // Amit Singh
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 500000, // ₹5,000
        paymentDate: now.minus({ days: 3 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.CASH,
        notes: 'Cash payment on site',
        createdBy: adminId,
      },
      // Advances
      {
        workerId: createdWorkers[2]._id, // Suresh Verma
        type: WORKER_TRANSACTION_TYPES.ADVANCE,
        amountPaise: 200000, // ₹2,000
        paymentDate: now.minus({ days: 8 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.UPI,
        transactionReference: 'UPI/ADV/829104819',
        notes: 'Advance for personal emergency',
        createdBy: adminId,
      },
      {
        workerId: createdWorkers[5]._id, // Deepak Gupta
        type: WORKER_TRANSACTION_TYPES.ADVANCE,
        amountPaise: 150000, // ₹1,500
        paymentDate: now.minus({ days: 6 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.CASH,
        notes: 'Tool purchase advance',
        createdBy: adminId,
      },
    ];

    await WorkerTransaction.insertMany(workerTransactions);
    console.log(`[Seed Dummy] Seeded ${workerTransactions.length} worker transactions.`);

    // 8. Seed Business Expenses
    console.log('[Seed Dummy] Seeding business expenses...');
    const expenses = [
      {
        title: 'Site Diesel & Transport Fuel',
        categoryId: categoriesMap['Travel & Fuel'] || categoriesMap['Miscellaneous'],
        amountPaise: 280000, // ₹2,800
        expenseDate: now.minus({ days: 2 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.UPI,
        description: 'Fuel for site generator and material pick-up vehicle',
        isPaid: true,
      },
      {
        title: 'Safety Helmets & High-Vis Vests',
        categoryId: categoriesMap['Safety Gear & Equipment'] || categoriesMap['Miscellaneous'],
        amountPaise: 420000, // ₹4,200
        expenseDate: now.minus({ days: 7 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.BANK_TRANSFER,
        description: '10 Sets of ISI marked safety helmets and gloves',
        isPaid: true,
      },
      {
        title: 'Worker Tea & Afternoon Refreshments',
        categoryId: categoriesMap['Site Refreshments / Tea'] || categoriesMap['Miscellaneous'],
        amountPaise: 165000, // ₹1,650
        expenseDate: now.minus({ days: 1 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.CASH,
        description: 'Weekly tea vendor settlement for site workers',
        isPaid: true,
      },
      {
        title: 'Masonry Tools & Cutting Discs',
        categoryId: categoriesMap['Hardware & Tools'] || categoriesMap['Miscellaneous'],
        amountPaise: 235000, // ₹2,350
        expenseDate: now.minus({ days: 4 }).toJSDate(),
        paymentMethod: PAYMENT_METHODS.UPI,
        description: 'Diamond cutting blades and trowels replacement',
        isPaid: true,
      },
    ];

    await Expense.insertMany(expenses);
    console.log(`[Seed Dummy] Seeded ${expenses.length} business expenses.`);

    // 9. Seed Finalized Billing Period & Draft Billing Period
    console.log('[Seed Dummy] Seeding company billing periods...');

    // Period 1: Previous cycle (1st to 15th) - FINALIZED
    const period1Start = now.minus({ days: 27 }).toISODate()!;
    const period1End = now.minus({ days: 14 }).toISODate()!;
    const billingItems = createdWorkers.map((w) => {
      const des = desMap.get(
        designationsData.find((d) => d.defaultCompanyDailyRatePaise === w.companyDailyRatePaise)?.name ||
          'General Site Labor'
      )!;
      const effectiveDays = 12;
      const totalAmountPaise = effectiveDays * w.companyDailyRatePaise;

      return {
        workerId: w._id,
        workerName: w.name,
        workerCode: w.workerCode,
        designationName: des.name,
        presentDays: 11,
        halfDays: 2,
        absentDays: 1,
        effectiveDays,
        companyDailyRatePaise: w.companyDailyRatePaise,
        totalAmountPaise,
      };
    });

    const totalBill1Paise = billingItems.reduce((acc, it) => acc + it.totalAmountPaise, 0);
    const received1Paise = 10000000; // ₹1,00,000 received
    const outstanding1Paise = totalBill1Paise - received1Paise;

    const billing1 = await BillingPeriod.create({
      periodStart: period1Start,
      periodEnd: period1End,
      billingNumber: 'BILL-2026-001',
      status: BILLING_STATUSES.PARTIALLY_PAID,
      totalAmountPaise: totalBill1Paise,
      totalReceivedPaise: received1Paise,
      outstandingPaise: outstanding1Paise,
      items: billingItems,
      finalizedAt: now.minus({ days: 13 }).toJSDate(),
      notes: 'Fortnightly site billing for workforce deployment',
    });

    // 10. Seed Company Payment (Client Receipt) & Allocation
    console.log('[Seed Dummy] Seeding company payment receipt & allocation...');
    const companyPayment = await CompanyPayment.create({
      amountPaise: received1Paise,
      paymentDate: now.minus({ days: 10 }).toJSDate(),
      paymentMethod: PAYMENT_METHODS.BANK_TRANSFER,
      transactionReference: 'CMS/RTGS/HDFC/0029104819',
      notes: 'Partial payment against invoice BILL-2026-001',
      createdBy: adminId,
    });

    await PaymentAllocation.create({
      companyPaymentId: companyPayment._id,
      billingPeriodId: billing1._id,
      allocatedAmountPaise: received1Paise,
    });

    console.log('----------------------------------------------------');
    console.log('✅ DUMMY DATA SEED COMPLETED SUCCESSFULLY!');
    console.log('----------------------------------------------------');
    console.log(`👤 Admin: ${admin.email}`);
    console.log(`🔑 UPI PIN: 1234`);
    console.log(`🔑 Password: ${config.admin.initialPassword || 'SecureAdminPassword123!'}`);
    console.log(`👷 Workers: 10 Active Workers enrolled`);
    console.log(`📅 Attendance: 140+ records over the past 14 days`);
    console.log(`💰 Company Billing: BILL-2026-001 (₹${(totalBill1Paise / 100).toLocaleString('en-IN')})`);
    console.log(`💵 Company Receipts: ₹${(received1Paise / 100).toLocaleString('en-IN')} received via RTGS`);
    console.log(`💸 Worker Payouts & Advances: 5 transactions recorded`);
    console.log(`🧾 Expenses: 4 categories recorded`);
    console.log('----------------------------------------------------');
  } catch (err) {
    console.error('[Seed Dummy] Error seeding dummy data:', err);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

seedDummyData();
