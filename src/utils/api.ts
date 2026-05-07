import { PaymentPayload, PaymentResult } from "@/types";

const TIMEOUT_MS = 6000;

export async function submitPayment(payload: PaymentPayload): Promise<PaymentResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch("/api/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      return {
        success: false,
        transactionId: payload.transactionId,
        status: "failed",
        reason: (data as { reason?: string }).reason || "Payment declined",
        timestamp: new Date().toISOString(),
      };
    }

    const data = await response.json();
    return data as PaymentResult;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof Error && err.name === "AbortError") {
      return {
        success: false,
        transactionId: payload.transactionId,
        status: "timeout",
        reason: "Request timed out. Please try again.",
        timestamp: new Date().toISOString(),
      };
    }
    return {
      success: false,
      transactionId: payload.transactionId,
      status: "failed",
      reason: "Network error. Check your connection.",
      timestamp: new Date().toISOString(),
    };
  }
}

export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}
