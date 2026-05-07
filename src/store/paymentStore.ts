import { create } from "zustand";
import { PaymentState, PaymentStatus, Transaction, Currency } from "@/types";
import { loadTransactions, saveTransactions } from "@/utils/storage";

interface PaymentStore extends PaymentState {
  setStatus: (status: PaymentStatus) => void;
  setError: (message: string | null) => void;
  startPayment: (transactionId: string) => void;
  recordTransaction: (transaction: Transaction) => void;
  updateTransactionAttempts: (id: string, attempts: number, status: Transaction["status"], reason?: string) => void;
  incrementAttempt: () => void;
  resetPayment: () => void;
  selectTransaction: (transaction: Transaction | null) => void;
  initFromStorage: () => void;
  clearHistory: () => void;
}

export const usePaymentStore = create<PaymentStore>((set, get) => ({
  status: "idle",
  currentTransactionId: null,
  currentAttempt: 1,
  maxAttempts: 3,
  errorMessage: null,
  transactions: [],
  selectedTransaction: null,

  setStatus: (status) => set({ status }),

  setError: (message) => set({ errorMessage: message }),

  startPayment: (transactionId) =>
    set({
      status: "processing",
      currentTransactionId: transactionId,
      currentAttempt: 1,
      errorMessage: null,
    }),

  recordTransaction: (transaction) => {
    const current = get().transactions;
    const exists = current.find((t) => t.id === transaction.id);
    let updated: Transaction[];
    if (exists) {
      updated = current.map((t) => (t.id === transaction.id ? transaction : t));
    } else {
      updated = [transaction, ...current];
    }
    saveTransactions(updated);
    set({ transactions: updated });
  },

  updateTransactionAttempts: (id, attempts, status, reason) => {
    const current = get().transactions;
    const updated = current.map((t) =>
      t.id === id ? { ...t, attempts, status, reason } : t
    );
    saveTransactions(updated);
    set({ transactions: updated });
  },

  incrementAttempt: () =>
    set((state) => ({
      currentAttempt: state.currentAttempt + 1,
      status: "processing",
      errorMessage: null,
    })),

  resetPayment: () =>
    set({
      status: "idle",
      currentTransactionId: null,
      currentAttempt: 1,
      errorMessage: null,
    }),

  selectTransaction: (transaction) => set({ selectedTransaction: transaction }),

  initFromStorage: () => {
    const transactions = loadTransactions();
    set({ transactions });
  },

  clearHistory: () => {
    saveTransactions([]);
    set({ transactions: [] });
  },
}));
