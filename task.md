# Workforce Management, Attendance & Financial Management (Niyojan)
## Standalone Architecture (Render Deployable Backend & Standalone Expo Mobile App)

---

### Project Structure
- `backend/`: Standalone Node.js + Express + TypeScript + MongoDB project, deployed on Render using `npm`.
- `mobile/`: Standalone React Native (Expo SDK 57) + TypeScript app using `npm`.

---

### 1. Complete Feature Checklist

- [x] **Administrator Authentication & Security**
  - [x] Single administrator account constraint (no public registration)
  - [x] Secure CLI-based administrator initialization script (`npm run seed:admin`)
  - [x] Secure emergency password reset CLI script (`npm run admin:reset-password`)
  - [x] JWT Access Token (~15 mins) & Rotating Refresh Token (~7 days)
  - [x] Admin sessions collection with hashed refresh tokens, token rotation & revocation
  - [x] Login screen with show/hide password, error handling, rate limiting
  - [x] Change Password with bcrypt verification, password strength rules, and session revocation
  - [x] Forgot Password & Reset Password workflow via SMTP email with 15-min single-use hashed recovery tokens
  - [x] Active admin & session verification middleware

- [x] **Design System & Mobile Navigation**
  - [x] Professional Navy & Blue theme (#173B70, #2563EB, #4F83E9, #F2F7FF, #E8F0FE, #F7F9FC, #FFFFFF)
  - [x] 5-tab bottom navigation (Dashboard, Workers, Attendance, Finance, Reports) using Expo Router
  - [x] Dashboard header quick access to Settings and Admin Profile
  - [x] Reusable UI components: Buttons, Cards, Inputs, Badges, Modals, Empty/Loading/Error states

- [x] **Designation Management**
  - [x] Designation CRUD (Name, default company daily rate, default worker daily wage, description, active/inactive)
  - [x] Associated worker count and list
  - [x] Rate independence: Changing designation rates does not alter existing worker rates or historical attendance

- [x] **Worker Management**
  - [x] Worker CRUD (Name, phone, workerCode unique, designationId, joiningDate, companyDailyRate, workerDailyWage, notes, isActive)
  - [x] Auto-population of rates from selected designation with administrator override
  - [x] Worker search (name, phone, code), filters (designation, active status), and sorting
  - [x] Detailed Worker Profile:
    - [x] Overview (rates, attendance counts, total earned, received, remaining wages, advance balance)
    - [x] Attendance (calendar, monthly summary, status history)
    - [x] Transactions (salary payments, advances, adjustments, reversals, payment methods, references)
    - [x] Details (edit details, deactivate/activate)
  - [x] Historical financial integrity on worker edits

- [x] **Attendance Management & Rate Snapshots**
  - [x] Daily calendar & monthly grid view with Present (1.0), Half Day (0.5), Absent (0.0)
  - [x] Individual & bulk attendance marking
  - [x] Immutable rate snapshots: `companyRateSnapshotPaise`, `workerWageSnapshotPaise`, `companyAmountPaise`, `workerWagePaise`
  - [x] Rate calculations: `Company Amount = Rate × Fraction`, `Worker Wage = Wage × Fraction`
  - [x] Unique compound index `(workerId, date)` preventing duplicate entries
  - [x] Attendance correction with audit reasons and timestamp tracking

- [x] **Worker Payments, Advances & Ledger**
  - [x] Payment transactions: `salary_payment`, `advance`, `adjustment`, `reversal`
  - [x] Payment methods: `cash` (optional ref), `upi` (mandatory txn ID), `bank_transfer` (mandatory UTR/bank ref)
  - [x] Worker balance engine: accrued wages, salary payments, advances, remaining wages, advance balances
  - [x] Reversal transactions: audit trail with reason, non-destructive accounting
  - [x] Worker statement generation (viewable on mobile, exportable to PDF/Excel)

- [x] **Company Billing & Receipt Installments**
  - [x] Billing generation by period (1st-15th, 16th-end of month, or custom) from finalized attendance
  - [x] Statuses: `draft`, `finalized`, `partially_paid`, `paid`
  - [x] Stable finalized billing with documented adjustments
  - [x] Company payment installments recording with payment method validation
  - [x] Payment allocation engine: linking payments to billing periods, tracking unallocated receipts
  - [x] Company billing statements (viewable, exportable to PDF)

- [x] **Expense Management**
  - [x] Categories: Transport, Food, Equipment, Maintenance, Accommodation, Fuel, Office, Misc, Custom
  - [x] Expense CRUD with date, payment method, description, receipt attachments
  - [x] Accrual vs cash distinction for expenses in financial accounting

- [x] **Financial Engine & Reporting**
  - [x] Integer paise arithmetic throughout backend (zero floating point roundoff errors)
  - [x] Formula: `Company Revenue Earned` = Sum of finalized billable attendance + valid adjustments
  - [x] Formula: `Company Receivables` = Finalized Billing - Allocated Receipts
  - [x] Formula: `Worker Wages Accrued` = Sum of attendance-based worker wages
  - [x] Formula: `Worker Outstanding Wages` = Accrued Wages - Salary Payments
  - [x] Formula: `Gross Margin` = Company Revenue Earned - Worker Wages Accrued
  - [x] Formula: `Net Operating Profit` = Gross Margin - Business Expenses
  - [x] Formula: `Cash Position` = Company Receipts - Worker Payments/Advances - Expenses Paid
  - [x] Reports tab: Attendance, Worker Earnings, Company Billing, Expenses, P&L, Financial Summary
  - [x] Date filtering (Today, This Week, This Month, Previous Month, Custom)

- [x] **Dashboard**
  - [x] Key KPI cards (Active workers, present today, today's billing, receivables, accrued wages, outstanding wages, receipts, expenses, gross margin, net profit)
  - [x] Interactive trends (Billing, wages, receipts, expenses, margin, attendance)
  - [x] Quick Actions: Add Worker, Mark Attendance, Record Worker Payment, Record Company Receipt, Add Expense, Generate Billing
  - [x] Recent transactions, receipts, expenses, and pending alerts

- [x] **Excel & PDF Exports & Historical Import**
  - [x] Excel export: 10 structured worksheets with consistent formatting
  - [x] PDF export: Worker statements, receipts, billing statements, attendance, P&L reports
  - [x] Historical Excel Import: Multi-sheet detection, column mapping, validation, duplicate detection, row errors, atomic/safe batch import

- [x] **Offline Attendance & Sync**
  - [x] Expo SQLite local storage for workers, designations, and pending attendance queue
  - [x] Offline attendance recording and queueing with unique operation IDs
  - [x] Safe idempotent sync service with conflict detection and review
  - [x] Financial operations remain strictly server-authoritative

---

### 2. Development Phases Tracking

- [x] Phase 1: Standalone backend setup & architecture
- [x] Phase 2: Backend models, authentication, security & admin seeding
- [x] Phase 3: Financial engine & business logic services
- [x] Phase 4: Full backend REST API endpoints & automated test suite
- [x] Phase 5: Mobile app setup (Expo SDK 57, npm, Expo Router, NativeWind)
- [x] Phase 6: Mobile UI implementation (Auth, Dashboard, Workers, Attendance, Finance, Reports, Settings)
- [x] Phase 7: Offline SQLite attendance storage & sync engine
- [x] Phase 8: Excel/PDF reporting & Historical Excel Import
- [x] Phase 9: Verification, Expo Doctor (21/21 passed), TypeScript checks & final deployment readiness
