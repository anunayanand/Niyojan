# Niyojan — Complete Native Authentication, App Lock & Opening Animation Architecture

---

## 1. System Overview & Security Layers

Niyojan enforces two distinct, non-bypassable security layers:

```
[Device Launch / Reopen]
       │
       ▼
┌──────────────────────────────────────────────┐
│       PHASE 1: Opening Animation            │
│  (1.5 - 2.0s Brand scale/fade animation)     │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
         [Is Admin Session Valid & Active?]
                 /            \
               NO              YES
               /                \
              ▼                  ▼
┌───────────────────────────┐   [Is Local Security PIN Configured?]
│ LAYER 1: Master Password  │         /                     \
│ - Admin email & password  │       NO                      YES
│ - Self-contained JWT/Hash │       /                         \
│ - Single admin identity   │      ▼                           ▼
└─────────────┬─────────────┘ ┌──────────────────────┐ ┌───────────────────────────┐
              │               │ First-Time PIN Setup │ │ LAYER 2: App Lock Screen  │
              ▼               │ - Create 4-digit PIN │ │ - 4-digit PIN unlock      │
     [PIN Setup Required]     │ - Confirm PIN        │ │ - Biometric unlock        │
              │               │ - Salted verifier in │ │ - Progressive lockout     │
              │               │   Expo SecureStore   │ │ - "Forgot PIN" -> Re-auth │
              ▼               └──────────┬───────────┘ └─────────────┬─────────────┘
      (Redirect to Setup)                │                           │
                                         ▼                           ▼
                              ┌────────────────────────────────────────┐
                              │ UNLOCKED: Niyojan App Dashboard        │
                              │ (Background -> Auto-lock timer active) │
                              └────────────────────────────────────────┘
```

---

## 2. Authentication Flow Matrix

| User State | Trigger / Scenario | Allowed Routes | Next Action |
|---|---|---|---|
| **INITIALIZING** | App cold boot | `/opening` | Run opening animation (1.5-2.0s) & check Clerk session + PIN state. |
| **UNAUTHENTICATED** | No active Clerk session or session expired | `/(auth)/login`, `/(auth)/forgot-password` | Prompt for Clerk admin credentials. |
| **PIN_SETUP_REQUIRED** | Clerk authenticated, but no PIN exists in SecureStore | `/(auth)/pin-setup` | Force 4-digit PIN entry and confirmation. |
| **PIN_UNLOCK_REQUIRED** | Clerk session active, PIN exists, app cold start or auto-locked | `/(auth)/app-lock` | Prompt for PIN or Biometrics. Progressive delay on failed attempts. |
| **AUTHENTICATED / UNLOCKED** | PIN passed or biometric verified | `/(tabs)/*`, `/workers/*`, `/finance/*`, etc. | Full access to business features and live API syncing. |
| **PIN_RECOVERY** | Admin taps "Forgot PIN?" on app lock | `/(auth)/pin-recovery` -> `/(auth)/login` | Require fresh Clerk credentials before allowing PIN recreation. |

---

## 3. Technology Stack & Packages

- **Mobile**:
  - `Expo SDK 57` (strictly preserved)
  - `@clerk/clerk-expo` (~2.20.0) — Clerk Authentication & session management.
  - `expo-secure-store` (~57.0.0) — Token cache & salted PIN verifier storage.
  - `expo-local-authentication` (~57.0.0) — Optional Biometric unlock (Fingerprint / FaceID).
  - `expo-crypto` (~57.0.0) — Cryptographic salting and SHA-256 hash generation for PIN verifier.
  - `react-native-reanimated` (4.5.1) — Opening sequence, keypad shake animation, and screen transitions.
  - `zustand` (5.0.3) — App security & lifecycle lock state machine.
- **Backend**:
  - Node.js + Express + TypeScript
  - `@clerk/express` — Token verification & identity validation against configured `AUTHORIZED_ADMIN_EMAIL`.

---

## 4. Implementation Checklist & Phase Tracker

- [x] **Phase 1: Dependency Installation & Setup**
  - [x] Install `@clerk/clerk-expo`, `expo-local-authentication`, `expo-crypto` in `mobile/`.
  - [x] Install `@clerk/express` in `backend/`.
  - [x] Add Clerk environment variables to `backend/.env` and `mobile/.env`.
- [x] **Phase 2: Local Security PIN Storage & Crypto Engine**
  - [x] Build `PinService.ts`: Salt generation, SHA-256 verifier, SecureStore read/write, attempt throttling.
  - [x] Build `BiometricService.ts`: Check hardware support, enrolled status, and biometric prompt.
  - [x] Build `SecuritySettingsService.ts`: Inactivity lock timeout (0s, 30s, 1m, 5m), biometric preference.
- [x] **Phase 3: Central Security State Machine & Store**
  - [x] Build `securityStore.ts`: Track `securityState`, `isLocked`, `autoLockTimeout`, `lastBackgroundTimestamp`.
  - [x] Connect AppState lifecycle listener to lock upon background timeout.
- [x] **Phase 4: Opening Animation**
  - [x] Build `OpeningAnimationScreen.tsx` with Reanimated (Logo reveal, brand title, tagline, 1.5–2s duration).
  - [x] Route smoothly to Login, PIN Setup, or App Lock.
- [x] **Phase 5: Clerk Integration & Login Flow**
  - [x] Configure Clerk token cache with Expo SecureStore.
  - [x] Build `LoginScreen.tsx` matching Niyojan design system with email, password, show/hide, forgot password.
  - [x] Build `ForgotPasswordScreen.tsx` using Clerk's native password reset flow.
- [x] **Phase 6: First-Time PIN Setup**
  - [x] Screen 1: "Secure your Niyojan" (4 digit keypad, PIN indicator dots).
  - [x] Screen 2: "Confirm your PIN" (matching verification, secure save in SecureStore).
- [x] **Phase 7: Returning User App Lock Screen**
  - [x] "Welcome back" (centered numeric keypad, masked PIN dots, biometric prompt button).
  - [x] Shake animation on incorrect PIN.
  - [x] Progressive attempt delays (1-3 attempts normal, 4th attempt delay, etc.).
- [x] **Phase 8: Forgot PIN Recovery Flow**
  - [x] "Forgot PIN?" confirmation dialog.
  - [x] Sign out from local session -> Force Clerk reauthentication.
  - [x] Validate administrator identity -> Invalidate old PIN -> Redirect to PIN Setup.
- [x] **Phase 9: Settings — Security & Privacy**
  - [x] Change PIN (verify current -> new -> confirm).
  - [x] Toggle Biometric Unlock.
  - [x] Configure Auto-Lock timeout.
  - [x] Lock Immediately action.
  - [x] Clerk account details & Sign Out.
- [x] **Phase 10: Backend Clerk Token Verification & Admin Mapping**
  - [x] Update `authMiddleware.ts` to verify Clerk Bearer tokens.
  - [x] Enforce single authorized administrator identity.
- [x] **Phase 11: End-to-End Testing & Verification**
  - [x] Run backend tests and mobile TypeScript compilation.
  - [x] Verify security rules, fallback mechanisms, and safe areas.
