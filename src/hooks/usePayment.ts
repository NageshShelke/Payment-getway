import { useCallback } from "react";
import { CardFormData, CardType, Transaction } from "@/types";
import { usePaymentStore } from "@/store/paymentStore";
import { submitPayment } from "@/utils/api";

export function usePayment() {
  const store = usePaymentStore();

  const pay = useCallback(
    async (form: CardFormData, cardType: CardType, existingTxId?: string) => {
      const transactionId = existingTxId ?? crypto.randomUUID();
      const isRetry = !!existingTxId;

      if (!isRetry) {
        store.startPayment(transactionId);
      } else {
        store.incrementAttempt();
      }

      const cleanCard = form.cardNumber.replace(/\s/g, "");
      const attemptNum = isRetry ? store.currentAttempt : 1;

      const result = await submitPayment({
        transactionId,
        cardholderName: form.cardholderName,
        cardNumber: cleanCard,
        expiry: form.expiry,
        amount: parseFloat(form.amount),
        currency: form.currency,
        attemptNumber: attemptNum,
      });

      const transaction: Transaction = {
        id: transactionId,
        amount: parseFloat(form.amount),
        currency: form.currency,
        status: result.status,
        timestamp: result.timestamp,
        cardholderName: form.cardholderName,
        cardLast4: cleanCard.slice(-4),
        reason: result.reason,
        attempts: attemptNum,
      };

      store.recordTransaction(transaction);
      store.setStatus(result.status);

      if (result.reason) {
        store.setError(result.reason);
      }

      return { transactionId, result };
    },
    [store]
  );

  const retry = useCallback(
    async (form: CardFormData, cardType: CardType) => {
      const txId = store.currentTransactionId;
      if (!txId) return;
      store.updateTransactionAttempts(txId, store.currentAttempt + 1, "failed");
      await pay(form, cardType, txId);
    },
    [store, pay]
  );

  return { pay, retry };
}
