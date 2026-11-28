# Niyojan (Workforce, Attendance & Financial Management System)

A production-ready, single-company, single-administrator workforce and financial management application built with a modern standalone backend and an Expo SDK 57 React Native mobile app.

---

## 1. Project Overview & Business Model

- **Single Company, Single Administrator**: Only one administrator accesses the system. Workers have no accounts and cannot log in.
- **Accurate Financial Calculations**:
  - All monetary values are calculated and stored on the server as **integer paise** (zero floating-point precision loss).
  - **Company Revenue Earned** (Accrual basis): Sum of billable attendance amounts from finalized attendance and valid adjustments.
  - **Company Receivables**: `Finalized Billing - Allocated Receipts` (unallocated receipts tracked distinctly).
  - **Worker Wages Accrued**: Sum of attendance-based worker daily wage fractions.
  - **Worker Outstanding Wages**: `Accrued Wages - Total Money Received` (excess carried forward as `advanceBalance`).
  - **Gross Margin**: `Company Revenue Earned - Worker Wages Accrued`.
  - **Net Operating Profit**: `Gross Margin - Business Expenses`.
  - **Cash Position**: `Company Receipts - Worker Payments/Advances - Expenses Paid`.
- **Offline Attendance**: Local storage and pending sync queue powered by **Expo SQLite** with automatic and manual idempotent conflict synchronization.
- **Reporting & Exports**: 10-sheet structured Excel workbook, printable PDF financial statements, and multi-sheet historical Excel import.

---

## 2. Technology Stack

### Backend (Standalone & Ready for Render Deployment)
- Node.js 22.x
- Express.js & TypeScript
- MongoDB Atlas with Mongoose
- Security: bcryptjs (12 salt rounds), rotating JWT access (~15m) & refresh (~7d) tokens
- Helmet security headers, CORS origin whitelisting, Express Rate Limit
- Centralized Financial Calculation Engine (`FinancialEngine.ts`)
- Luxon for Asia/Kolkata timezone handling
- ExcelJS & XLSX for 10-sheet reporting & historical workbook import
- Nodemailer for password recovery email dispatch
- Vitest automated test suite

### Mobile (Standalone with Expo SDK 57)
- **Expo SDK 57** (React Native 0.86.3, React 19.2.3)
- TypeScript & Expo Router (File-based navigation)
- NativeWind v4 (Tailwind CSS)
- Zustand (Auth state and token handling)
- TanStack Query (Server state management & caching)
- Expo SQLite (Local offline storage and queue)
- Expo SecureStore (Hardware-backed token storage; zero AsyncStorage token storage)
- Expo Print & Expo Sharing (PDF exports & Excel workbook sharing)
- Lucide React Native icons

---

## 3. Repository Architecture

```text
Niyojan/
├── backend/                  # Standalone Node.js + Express backend (Render deployable)
│   ├── src/
│   │   ├── config/           # Environment & database configuration
│   │   ├── constants/        # System constants, colors, fractions & statuses
│   │   ├── controllers/      # REST API controllers
│   │   ├── middleware/       # Auth, Rate Limiter, Error Handler, Zod Validator
│   │   ├── models/           # Mongoose database models
│   │   ├── routes/           # API v1 routes
│   │   ├── scripts/          # Admin seed & emergency password reset CLI scripts
│   │   ├── services/         # Centralized Financial Engine & Audit Service
│   │   ├── tests/            # Vitest unit & integration test suite
│   │   ├── types/            # TypeScript interfaces
│   │   ├── utils/            # DB, Auth, Email & Logger utilities
│   │   ├── app.ts            # Express app factory with health check
│   │   └── index.ts          # Server entry point
│   ├── dist/                 # Compiled JavaScript build
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── .env
│
├── mobile/                   # Standalone Expo SDK 57 mobile application
│   ├── app/                  # Expo Router screens
│   │   ├── (auth)/           # Login, Forgot Password, Reset Password
│   │   ├── (tabs)/           # 5 Tabs: Dashboard, Workers, Attendance, Finance, Reports
│   │   ├── workers/          # Add worker, Worker profile, Statement view
│   │   ├── attendance/       # Daily attendance marking & bulk attendance
│   │   ├── finance/          # Record payment, Record receipt, Billing detail, Add expense
│   │   ├── settings/         # Admin profile, Change password, Sync center
│   │   ├── reports/          # Excel/PDF export & Historical import
│   │   └── _layout.tsx       # Root layout with QueryClient & Auth guard
│   ├── components/           # Reusable UI: Card, Button, Input, Badge, StatCard, Header
│   ├── src/
│   │   ├── constants/        # Theme palette (#173B70, #2563EB, etc.)
│   │   ├── database/         # Expo SQLite local database & pending queue
│   │   ├── services/         # API fetch client & Offline Sync Service
│   │   ├── store/            # Zustand authentication store
│   │   └── types/            # Mobile TypeScript interfaces
│   ├── app.json              # Expo configuration
│   ├── metro.config.js       # Metro bundler with NativeWind
│   ├── tailwind.config.js    # Tailwind theme configuration
│   ├── package.json
│   └── tsconfig.json
│
├── task.md                   # Comprehensive feature & implementation tracker
├── .gitignore
└── README.md
```

---

## 4. Setup & Startup Instructions

### Prerequisites
- Node.js 22.x or newer
- npm 11.x or newer
- MongoDB Atlas connection string (or local MongoDB)

---

### Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Configure environment variables**:
   Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/niyojan?retryWrites=true&w=majority

   ADMIN_NAME="Administrator"
   ADMIN_EMAIL="admin@niyojan.com"
   ADMIN_INITIAL_PASSWORD="SecureAdminPassword123!"

   JWT_ACCESS_SECRET="your_very_long_and_cryptographically_secure_access_secret_key_32_bytes_min"
   JWT_REFRESH_SECRET="your_very_long_and_cryptographically_secure_refresh_secret_key_32_bytes_min"
   ACCESS_TOKEN_EXPIRES_IN="15m"
   REFRESH_TOKEN_EXPIRES_DAYS=7

   SMTP_HOST="smtp.example.com"
   SMTP_PORT=587
   SMTP_USER="user@example.com"
   SMTP_PASSWORD="password"
   SMTP_FROM="Niyojan Workforce <noreply@niyojan.com>"
   APP_PUBLIC_URL="http://localhost:5000"
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Initialize Administrator**:
   Run the secure seed script to create the sole administrator account and default expense categories:
   ```bash
   npm run seed:admin
   ```

5. **Run Automated Tests**:
   ```bash
   npm test
   ```

6. **Build for Production**:
   ```bash
   npm run build
   ```

7. **Start Backend Server**:
   ```bash
   npm start
   # Or for development with hot reload:
   npm run dev
   ```
   The backend API will be live at `http://localhost:5000/api/v1` and health check at `http://localhost:5000/health`.

---

### Deploying Backend to Render

1. Create a new **Web Service** on [Render](https://render.com).
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to:
   ```bash
   npm install && npm run build
   ```
4. Set **Start Command** to:
   ```bash
   npm start
   ```
5. Add the environment variables from your `.env` in the Render dashboard.
6. Set the health check path to `/health`.
7. Seed the initial administrator in Render Shell:
   ```bash
   npm run seed:admin
   ```

---

### Emergency Password Reset (Backend CLI)

If the administrator forgets their password and cannot access SMTP email, run the authorized backend command:
```bash
npm run admin:reset-password -- "YourNewSecurePassword123!"
```
This updates the password hash, revokes all active sessions, and logs an audit record.

---

### Mobile Application Setup

1. **Navigate to the mobile directory**:
   ```bash
   cd mobile
   ```

2. **Configure API URL**:
   Set `EXPO_PUBLIC_API_URL` to your backend URL:
   - For local development: `http://<your-local-ip>:5000/api/v1`
   - For Render production: `https://<your-backend-app>.onrender.com/api/v1`

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Run Expo Doctor (Verification)**:
   ```bash
   npx expo-doctor
   ```

5. **Start Mobile App**:
   ```bash
   npm start
   ```
   Press `a` for Android Emulator, `i` for iOS Simulator, or scan the QR code with the Expo Go app on a physical device.

---

## 5. Security Architecture

- **No Public Registration**: Single administrator model. Admin creation is strictly server-side CLI (`npm run seed:admin`).
- **Cryptographic Password Security**: Bcrypt with 12 rounds of salt.
- **Token Security**: 15-minute access tokens and 7-day rotating refresh tokens. Previous tokens are invalidated upon rotation.
- **Zero Token Leakage**: Tokens are stored exclusively in hardware-backed `Expo SecureStore` on mobile, never in `AsyncStorage`.
- **Rate Limiting**: IP-based rate limiting on login (`/auth/login`) and recovery (`/auth/forgot-password`).
- **Payment Reference Enforcement**: UPI transactions strictly require transaction IDs; bank transfers require UTR / bank reference numbers.
- **Audit Trail**: Non-destructive financial tracking with reversal transactions and full audit logs in `audit_logs`.

---

## 6. Verification & Quality Assurance

- **Vitest Unit & Integration Tests**: 18/18 tests passed across financial engine, validation schemas, and cryptographic utilities.
- **Backend TypeScript Compilation**: 100% clean compilation (`tsc`) to `dist/`.
- **Mobile TypeScript Compilation**: 100% clean verification (`tsc --noEmit`).
- **Expo Doctor Check**: 21/21 checks passed on Expo SDK 57.
