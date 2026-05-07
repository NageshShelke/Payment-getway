import { CardType, CardFormErrors, CardFormData } from "@/types";

export function detectCardType(cardNumber: string): CardType {
  const cleaned = cardNumber.replace(/\s/g, "");
  if (/^4/.test(cleaned)) return "visa";
  if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return "mastercard";
  if (/^3[47]/.test(cleaned)) return "amex";
  return "unknown";
}

export function formatCardNumber(value: string, cardType: CardType): string {
  const cleaned = value.replace(/\D/g, "");
  if (cardType === "amex") {
    const p1 = cleaned.slice(0, 4);
    const p2 = cleaned.slice(4, 10);
    const p3 = cleaned.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  const chunks = cleaned.match(/.{1,4}/g) || [];
  return chunks.join(" ");
}

export function formatExpiry(value: string): string {
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 2) + (cleaned.length > 2 ? "/" + cleaned.slice(2, 4) : "");
  }
  return cleaned;
}

export function isExpiryValid(expiry: string): boolean {
  const match = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year = parseInt(match[2], 10) + 2000;
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expDate = new Date(year, month - 1, 1);
  const nowStart = new Date(now.getFullYear(), now.getMonth(), 1);
  return expDate >= nowStart;
}

export function validateForm(data: CardFormData, cardType: CardType): CardFormErrors {
  const errors: CardFormErrors = {};
  if (!data.cardholderName.trim()) {
    errors.cardholderName = "Cardholder name is required";
  } else if (data.cardholderName.trim().length < 2) {
    errors.cardholderName = "Name must be at least 2 characters";
  }

  const cleanCard = data.cardNumber.replace(/\s/g, "");
  const expectedLength = cardType === "amex" ? 15 : 16;
  if (!cleanCard) {
    errors.cardNumber = "Card number is required";
  } else if (cleanCard.length < expectedLength) {
    errors.cardNumber = `Card number must be ${expectedLength} digits`;
  }

  if (!data.expiry) {
    errors.expiry = "Expiry date is required";
  } else if (!isExpiryValid(data.expiry)) {
    errors.expiry = "Invalid or expired date";
  }

  const cvvLength = cardType === "amex" ? 4 : 3;
  if (!data.cvv) {
    errors.cvv = "CVV is required";
  } else if (data.cvv.length < cvvLength) {
    errors.cvv = `CVV must be ${cvvLength} digits`;
  }

  const amount = parseFloat(data.amount);
  if (!data.amount) {
    errors.amount = "Amount is required";
  } else if (isNaN(amount) || amount <= 0) {
    errors.amount = "Enter a valid amount";
  } else if (amount > 100000) {
    errors.amount = "Amount exceeds maximum limit";
  }

  return errors;
}

export function validateField(
  field: keyof CardFormErrors,
  data: CardFormData,
  cardType: CardType
): string | undefined {
  const allErrors = validateForm(data, cardType);
  return allErrors[field];
}

export function maskCardNumber(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\s/g, "");
  if (cleaned.length <= 4) return cardNumber;
  const last4 = cleaned.slice(-4);
  const masked = "•".repeat(cleaned.length - 4) + last4;
  const chunks = masked.match(/.{1,4}/g) || [];
  return chunks.join(" ");
}
