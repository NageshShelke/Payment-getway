# SecurePay — Payment Gateway

A production-grade Payment Gateway UI built with **Next.js 14 (App Router)**, **TypeScript**, and **Zustand**.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript (strict, no `any`)
- **State Management**: Zustand — chosen for its minimal boilerplate, strong TypeScript support, and simplicity for this scale of app. Redux Toolkit would add unnecessary ceremony for a single-domain state.
- **Styling**: Tailwind CSS with custom design tokens
- **Fonts**: DM Sans, DM Mono, DM Serif Display (Google Fonts)

## Folder Structure

```
src/
├── app/
│   ├── api/pay/route.ts     # Mock payment gateway route handler
│   ├── layout.tsx           # Root layout with fonts
│   ├── page.tsx             # Main page orchestrator
│   └── globals.css
├── components/
│   ├── CardInput.tsx        # Accessible input component with error states
│   ├── CardPreview.tsx      # Live 3D card preview
│   ├── PaymentForm.tsx      # Payment form with all fields
│   ├── StatusScreen.tsx     # Processing/Success/Failed/Timeout screens
│   ├── TransactionDetail.tsx # Transaction detail modal
│   └── TransactionHistory.tsx # Persisted transaction list
├── hooks/
│   ├── usePaymentForm.ts    # Form state, validation, formatting
│   └── usePayment.ts        # API submission and retry logic
├── store/
│   └── paymentStore.ts      # Zustand global state
├── types/
│   └── index.ts             # All TypeScript interfaces
└── utils/
    ├── api.ts               # fetch wrapper with AbortController
    ├── storage.ts           # localStorage helpers
    └── validation.ts        # Validation, formatting, card detection
```

## Features Implemented

### Payment Form
- [x] Real-time per-field validation (on blur + on change after touch)
- [x] Submit button disabled until form is fully valid
- [x] Card number auto-formatted every 4 digits
- [x] Visa / Mastercard / Amex detection from first digits
- [x] Expiry rejects past dates
- [x] CVV: 3 digits (standard) or 4 digits (Amex)
- [x] Amount field with INR / USD currency selector

### Card Preview
- [x] Live card preview updating as user types
- [x] Shows card number, cardholder name, expiry
- [x] Flips to show masked CVV on CVV focus
- [x] Card-type-specific gradient and logo

### Payment Lifecycle
- [x] States: Idle → Processing → Success / Failed / Timeout
- [x] Processing spinner shown during request (~2s gateway delay)
- [x] Distinct UI for each outcome

### Gateway Simulation (`/api/pay`)
- [x] ~60% success
- [x] ~25% failure with reason string
- [x] ~15% timeout (responds after 8s, frontend cancels at 6s)

### Failure Handling & Retry
- [x] Max 3 attempts per transaction
- [x] Attempt counter displayed (e.g. "Attempt 2 of 3")
- [x] Retry disabled and final message shown after 3 failures
- [x] Same transaction ID reused across retries

### Transaction History
- [x] Persisted in `localStorage` across page refreshes
- [x] Shows ID (truncated), amount, status, timestamp
- [x] Click any transaction to view full details in a modal
- [x] Clear all history option

### Idempotency
- [x] `crypto.randomUUID()` generates unique transaction ID before first attempt
- [x] Same ID passed on every retry
- [x] History deduplicates by ID

### Accessibility
- [x] All inputs have visible labels
- [x] Errors linked via `aria-describedby`
- [x] `aria-invalid` on invalid inputs
- [x] Focus managed after state transitions (heading receives focus on result screen)
- [x] Modal has `role="dialog"` and `aria-modal`
- [x] Keyboard navigation throughout

### Responsiveness
- [x] Mobile (375px) and desktop (1280px) layouts tested
- [x] Single-column on mobile, side-by-side on desktop

### UX Details
- [x] Double submission prevented (`isSubmitting` guard)
- [x] AbortController with 6s signal for timeout handling
- [x] Network errors handled separately from API failures
- [x] Friendly error messages (no raw error objects exposed)
- [x] "Please do not close this window" during processing

## Assumptions

- Card numbers are masked after typing (last 4 visible) for security UX
- The mock gateway uses true randomness; in production this would be deterministic based on card/amount rules
- Currency formatting uses `Intl.NumberFormat` with `en-IN` locale
- History is stored client-side only (no backend persistence)

## What I'd Improve Given More Time

1. **E2E tests** with Playwright covering the full payment lifecycle
2. **Unit tests** for all validation and utility functions (Jest)
3. **Optimistic UI** — update history immediately, then reconcile with server response
4. **3D card flip animation** between front and back face
5. **Receipt download** as PDF on success
6. **Dark/Light theme toggle**
7. **Analytics events** (payment attempted, success rate, etc.)
8. **Rate limiting** on the API route
9. **Card number Luhn validation** on the frontend
10. **OTP / 3D Secure simulation** step

## Commit Convention

- `feat:` — new feature
- `fix:` — bug fix
- `refactor:` — code restructuring
- `style:` — UI/CSS changes
- `chore:` — tooling / config
