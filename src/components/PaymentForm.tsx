"use client";
import { useRef, useEffect } from "react";
import { CardFormData, CardType, Currency } from "@/types";
import { CardFormErrors } from "@/types";
import CardInput from "./CardInput";
import clsx from "clsx";

interface PaymentFormProps {
  form: CardFormData;
  errors: CardFormErrors;
  touched: Partial<Record<keyof CardFormData, boolean>>;
  cardType: CardType;
  showCvv: boolean;
  setShowCvv: (v: boolean) => void;
  isValid: boolean;
  isSubmitting: boolean;
  currentAttempt: number;
  maxAttempts: number;
  onFieldChange: (field: keyof CardFormData, value: string) => void;
  onFieldBlur: (field: keyof CardFormData) => void;
  onSubmit: () => void;
}

const CURRENCIES: Currency[] = ["INR", "USD"];

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: "₹",
  USD: "$",
};

export default function PaymentForm({
  form,
  errors,
  touched,
  cardType,
  showCvv,
  setShowCvv,
  isValid,
  isSubmitting,
  currentAttempt,
  maxAttempts,
  onFieldChange,
  onFieldBlur,
  onSubmit,
}: PaymentFormProps) {
  const submitRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && isValid && !isSubmitting) {
      onSubmit();
    }
  };

  return (
    <div className="flex flex-col gap-5" onKeyDown={handleKeyDown}>
      {/* Cardholder Name */}
      <CardInput
        label="Cardholder Name"
        id="cardholderName"
        placeholder="John Doe"
        value={form.cardholderName}
        onChange={(e) => onFieldChange("cardholderName", e.target.value)}
        onBlur={() => onFieldBlur("cardholderName")}
        error={errors.cardholderName}
        touched={touched.cardholderName}
        autoComplete="cc-name"
        inputMode="text"
      />

      {/* Card Number */}
      <CardInput
        label="Card Number"
        id="cardNumber"
        placeholder={cardType === "amex" ? "3782 822463 10005" : "4242 4242 4242 4242"}
        value={form.cardNumber}
        onChange={(e) => onFieldChange("cardNumber", e.target.value)}
        onBlur={() => onFieldBlur("cardNumber")}
        error={errors.cardNumber}
        touched={touched.cardNumber}
        autoComplete="cc-number"
        inputMode="numeric"
      />

      {/* Expiry & CVV */}
      <div className="grid grid-cols-2 gap-4">
        <CardInput
          label="Expiry Date"
          id="expiry"
          placeholder="MM/YY"
          value={form.expiry}
          onChange={(e) => onFieldChange("expiry", e.target.value)}
          onBlur={() => onFieldBlur("expiry")}
          error={errors.expiry}
          touched={touched.expiry}
          autoComplete="cc-exp"
          inputMode="numeric"
        />
        <CardInput
          label={`CVV${cardType === "amex" ? " (4 digits)" : ""}`}
          id="cvv"
          placeholder={cardType === "amex" ? "1234" : "123"}
          value={form.cvv}
          onChange={(e) => onFieldChange("cvv", e.target.value)}
          onBlur={() => {
            onFieldBlur("cvv");
            setShowCvv(false);
          }}
          onFocus={() => setShowCvv(true)}
          error={errors.cvv}
          touched={touched.cvv}
          autoComplete="cc-csc"
          inputMode="numeric"
          type="password"
          rightElement={
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-dim"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          }
        />
      </div>

      {/* Amount + Currency */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="amount" className="text-silver text-xs font-medium tracking-wider uppercase">
          Amount
        </label>
        <div className="flex gap-2">
          {/* Currency selector */}
          <div className="relative">
            <select
              value={form.currency}
              onChange={(e) => onFieldChange("currency", e.target.value)}
              className="appearance-none bg-graphite border border-muted/60 rounded-lg pl-3 pr-8 py-3
                         text-snow text-sm focus:outline-none focus:border-gold/60 focus:ring-1 
                         focus:ring-gold/50 transition-all duration-200 cursor-pointer"
              aria-label="Currency"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {CURRENCY_SYMBOLS[c]} {c}
                </option>
              ))}
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg viewBox="0 0 24 24" className="w-3 h-3 text-dim" fill="currentColor">
                <path d="M7 10l5 5 5-5z" />
              </svg>
            </div>
          </div>

          {/* Amount input */}
          <div className="flex-1 flex flex-col gap-1.5">
            <input
              id="amount"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => onFieldChange("amount", e.target.value)}
              onBlur={() => onFieldBlur("amount")}
              aria-describedby={touched.amount && errors.amount ? "amount-error" : undefined}
              aria-invalid={touched.amount && !!errors.amount ? "true" : "false"}
              inputMode="decimal"
              className={clsx(
                "w-full bg-graphite border rounded-lg px-4 py-3 text-snow font-mono text-sm",
                "placeholder:text-muted focus:outline-none transition-all duration-200 focus:ring-1 focus:ring-gold/50",
                touched.amount && errors.amount
                  ? "border-crimson/60 focus:border-crimson focus:ring-crimson/30"
                  : "border-muted/60 focus:border-gold/60"
              )}
            />
          </div>
        </div>
        {touched.amount && errors.amount && (
          <p id="amount-error" role="alert" className="text-crimson text-xs flex items-center gap-1">
            <span aria-hidden="true">⚠</span>
            {errors.amount}
          </p>
        )}
      </div>

      {/* Attempt counter */}
      {currentAttempt > 1 && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber/10 border border-amber/20">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-amber shrink-0" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
          </svg>
          <span className="text-amber text-sm">
            Attempt {currentAttempt} of {maxAttempts}
          </span>
        </div>
      )}

      {/* Submit */}
      <button
        ref={submitRef}
        onClick={onSubmit}
        disabled={!isValid || isSubmitting}
        aria-busy={isSubmitting}
        className={clsx(
          "relative w-full rounded-xl py-4 px-6 font-semibold text-base tracking-wider transition-all duration-300",
          "focus:outline-none focus:ring-2 focus:ring-gold/60 focus:ring-offset-2 focus:ring-offset-carbon",
          isValid && !isSubmitting
            ? "bg-gold text-obsidian hover:bg-gold-light hover:shadow-lg hover:shadow-gold/20 cursor-pointer"
            : "bg-muted text-dim cursor-not-allowed",
          "overflow-hidden"
        )}
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-3">
            <svg
              className="animate-spin w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path d="M12 2a10 10 0 0 1 10 10" />
            </svg>
            Processing Payment...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
            {currentAttempt > 1 ? `Retry Payment (${currentAttempt}/${maxAttempts})` : "Pay Now"}
          </span>
        )}
      </button>

      <p className="text-center text-dim text-xs flex items-center justify-center gap-1.5">
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
        </svg>
        256-bit SSL encrypted · Your data is safe
      </p>
    </div>
  );
}
