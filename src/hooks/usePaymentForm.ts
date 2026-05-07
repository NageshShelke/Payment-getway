import { useState, useCallback } from "react";
import { CardFormData, CardFormErrors, CardType } from "@/types";
import {
  detectCardType,
  formatCardNumber,
  formatExpiry,
  validateField,
  validateForm,
} from "@/utils/validation";

const initialForm: CardFormData = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
  amount: "",
  currency: "INR",
};

export function usePaymentForm() {
  const [form, setForm] = useState<CardFormData>(initialForm);
  const [errors, setErrors] = useState<CardFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CardFormData, boolean>>>({});
  const [showCvv, setShowCvv] = useState(false);

  const cardType: CardType = detectCardType(form.cardNumber);

  const updateField = useCallback(
    (field: keyof CardFormData, value: string) => {
      let processed = value;

      if (field === "cardNumber") {
        const type = detectCardType(value);
        processed = formatCardNumber(value, type);
        const maxLen = type === "amex" ? 17 : 19; // with spaces
        processed = processed.slice(0, maxLen);
      }
      if (field === "expiry") {
        processed = formatExpiry(value);
        processed = processed.slice(0, 5);
      }
      if (field === "cvv") {
        processed = value.replace(/\D/g, "");
        const maxCvv = cardType === "amex" ? 4 : 3;
        processed = processed.slice(0, maxCvv);
      }
      if (field === "amount") {
        processed = value.replace(/[^0-9.]/g, "");
        const parts = processed.split(".");
        if (parts.length > 2) processed = parts[0] + "." + parts.slice(1).join("");
      }

      const newForm = { ...form, [field]: processed };
      setForm(newForm);

      if (touched[field]) {
        const err = validateField(field as keyof CardFormErrors, newForm, cardType);
        setErrors((prev) => ({ ...prev, [field]: err }));
      }
    },
    [form, touched, cardType]
  );

  const blurField = useCallback(
    (field: keyof CardFormData) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const err = validateField(field as keyof CardFormErrors, form, cardType);
      setErrors((prev) => ({ ...prev, [field]: err }));
    },
    [form, cardType]
  );

  const isValid = Object.keys(validateForm(form, cardType)).length === 0;

  const resetForm = useCallback(() => {
    setForm(initialForm);
    setErrors({});
    setTouched({});
    setShowCvv(false);
  }, []);

  const touchAll = useCallback(() => {
    const allTouched: Partial<Record<keyof CardFormData, boolean>> = {};
    (Object.keys(initialForm) as Array<keyof CardFormData>).forEach((k) => {
      allTouched[k] = true;
    });
    setTouched(allTouched);
    const allErrors = validateForm(form, cardType);
    setErrors(allErrors);
  }, [form, cardType]);

  return {
    form,
    errors,
    touched,
    cardType,
    showCvv,
    setShowCvv,
    updateField,
    blurField,
    isValid,
    resetForm,
    touchAll,
  };
}
