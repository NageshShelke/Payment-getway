"use client";
import { useEffect, useRef } from "react";
import { PaymentStatus, Transaction, Currency } from "@/types";
import { formatCurrency, formatTimestamp } from "@/utils/api";
import clsx from "clsx";

interface StatusScreenProps {
  status: PaymentStatus;
  transaction?: Transaction | null;
  errorMessage: string | null;
  currentAttempt: number;
  maxAttempts: number;
  onRetry: () => void;
  onNewPayment: () => void;
}

function SuccessIcon() {
  return (
    <div className="relative w-20 h-20 mx-auto">
      <div className="absolute inset-0 rounded-full bg-emerald/20 animate-ping" />
      <div className="relative w-20 h-20 rounded-full bg-emerald/10 border-2 border-emerald flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-10 h-10 text-emerald" fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function FailedIcon() {
  return (
    <div className="w-20 h-20 mx-auto rounded-full bg-crimson/10 border-2 border-crimson flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-10 h-10 text-crimson" fill="none" stroke="currentColor" strokeWidth={2.5}>
        <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
        <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function TimeoutIcon() {
  return (
    <div className="w-20 h-20 mx-auto rounded-full bg-amber/10 border-2 border-amber flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-10 h-10 text-amber" fill="none" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12,6 12,12 16,14" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function ProcessingScreen() {
  return (
    <div className="flex flex-col items-center gap-6 py-8 animate-fade-in">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-2 border-gold/20" />
        <div className="absolute inset-0 rounded-full border-2 border-t-gold animate-spin" />
        <div className="absolute inset-3 rounded-full border-2 border-gold/10" />
        <div className="absolute inset-3 rounded-full border-2 border-t-gold/60 animate-spin-slow" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-7 h-7 text-gold" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-snow text-xl font-semibold mb-2">Processing Payment</h2>
        <p className="text-dim text-sm">Communicating with payment gateway...</p>
        <p className="text-dim/60 text-xs mt-1">Please do not close this window</p>
      </div>

      <div className="w-48 h-1 bg-graphite rounded-full overflow-hidden">
        <div
          className="h-full bg-gold rounded-full"
          style={{
            animation: "progress 2s ease-in-out infinite",
            width: "30%",
          }}
        />
      </div>

      <style jsx>{`
        @keyframes progress {
          0% { width: 10%; margin-left: 0; }
          50% { width: 50%; margin-left: 30%; }
          100% { width: 10%; margin-left: 90%; }
        }
      `}</style>
    </div>
  );
}

export default function StatusScreen({
  status,
  transaction,
  errorMessage,
  currentAttempt,
  maxAttempts,
  onRetry,
  onNewPayment,
}: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status !== "processing" && headingRef.current) {
      headingRef.current.focus();
    }
  }, [status]);

  if (status === "processing") return <ProcessingScreen />;

  const canRetry = (status === "failed" || status === "timeout") && currentAttempt < maxAttempts;
  const maxReached = (status === "failed" || status === "timeout") && currentAttempt >= maxAttempts;

  return (
    <div className="flex flex-col items-center gap-6 py-4 animate-slide-up">
      {status === "success" && <SuccessIcon />}
      {status === "failed" && <FailedIcon />}
      {status === "timeout" && <TimeoutIcon />}

      <div className="text-center" role="status" aria-live="polite">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className={clsx(
            "text-2xl font-semibold mb-2 outline-none",
            status === "success" && "text-emerald",
            status === "failed" && "text-crimson",
            status === "timeout" && "text-amber"
          )}
        >
          {status === "success" && "Payment Successful!"}
          {status === "failed" && "Payment Failed"}
          {status === "timeout" && "Request Timed Out"}
        </h2>

        <p className="text-dim text-sm max-w-xs">
          {status === "success" && "Your transaction has been processed successfully."}
          {status === "failed" && (errorMessage || "Your payment could not be processed.")}
          {status === "timeout" && "The request took too long. Please try again."}
        </p>
      </div>

      {/* Transaction details */}
      {transaction && (
        <div className="w-full bg-graphite/50 rounded-xl border border-muted/30 divide-y divide-muted/20">
          <div className="px-5 py-4">
            <p className="text-dim text-xs uppercase tracking-wider mb-0.5">Amount</p>
            <p className="text-snow text-lg font-semibold">
              {formatCurrency(transaction.amount, transaction.currency)}
            </p>
          </div>
          <div className="px-5 py-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-dim text-xs uppercase tracking-wider mb-0.5">Transaction ID</p>
              <p className="text-silver text-xs font-mono truncate">{transaction.id.slice(0, 18)}...</p>
            </div>
            <div>
              <p className="text-dim text-xs uppercase tracking-wider mb-0.5">Card</p>
              <p className="text-silver text-xs font-mono">•••• {transaction.cardLast4}</p>
            </div>
          </div>
          <div className="px-5 py-4">
            <p className="text-dim text-xs uppercase tracking-wider mb-0.5">Time</p>
            <p className="text-silver text-xs">{formatTimestamp(transaction.timestamp)}</p>
          </div>
          {transaction.reason && status !== "success" && (
            <div className="px-5 py-4">
              <p className="text-dim text-xs uppercase tracking-wider mb-0.5">Reason</p>
              <p className="text-crimson text-xs">{transaction.reason}</p>
            </div>
          )}
        </div>
      )}

      {/* Attempt indicator */}
      {(status === "failed" || status === "timeout") && (
        <div className="flex items-center gap-2">
          {Array.from({ length: maxAttempts }).map((_, i) => (
            <div
              key={i}
              className={clsx(
                "w-2.5 h-2.5 rounded-full transition-all",
                i < currentAttempt ? "bg-crimson" : "bg-muted"
              )}
            />
          ))}
          <span className="text-dim text-xs ml-1">
            {currentAttempt}/{maxAttempts} attempts used
          </span>
        </div>
      )}

      {/* Max retries message */}
      {maxReached && (
        <div className="w-full px-4 py-3 rounded-lg bg-crimson/10 border border-crimson/20 text-center">
          <p className="text-crimson text-sm font-medium">Maximum retry attempts reached</p>
          <p className="text-crimson/70 text-xs mt-0.5">
            Please contact your bank or try a different card.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full">
        {canRetry && (
          <button
            onClick={onRetry}
            className="w-full py-3.5 rounded-xl bg-gold text-obsidian font-semibold tracking-wide
                       hover:bg-gold-light transition-all duration-200 focus:outline-none focus:ring-2 
                       focus:ring-gold/60 focus:ring-offset-2 focus:ring-offset-carbon"
          >
            Retry Payment
          </button>
        )}
        <button
          onClick={onNewPayment}
          className={clsx(
            "w-full py-3.5 rounded-xl font-semibold tracking-wide transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-gold/60 focus:ring-offset-2 focus:ring-offset-carbon",
            status === "success"
              ? "bg-gold text-obsidian hover:bg-gold-light"
              : "bg-graphite text-silver border border-muted/60 hover:border-silver/40 hover:text-snow"
          )}
        >
          {status === "success" ? "Make Another Payment" : "Start Over"}
        </button>
      </div>
    </div>
  );
}
