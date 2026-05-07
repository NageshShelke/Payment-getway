export type CardType = "visa" | "mastercard" | "amex" | "unknown";

export type PaymentStatus = "idle" | "processing" | "success" | "failed" | "timeout";

export type Currency = "INR" | "USD";

export interface CardFormData {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface CardFormErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  amount?: string;
}

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  amount: number;
  currency: Currency;
  attemptNumber: number;
}

export interface PaymentResult {
  success: boolean;
  transactionId: string;
  status: "success" | "failed" | "timeout";
  reason?: string;
  timestamp: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: "success" | "failed" | "timeout";
  timestamp: string;
  cardholderName: string;
  cardLast4: string;
  reason?: string;
  attempts: number;
}

export interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  currentAttempt: number;
  maxAttempts: number;
  errorMessage: string | null;
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
}
