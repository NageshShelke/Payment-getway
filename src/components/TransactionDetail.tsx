"use client";
import { useEffect, useRef } from "react";
import { Transaction } from "@/types";
import { formatCurrency, formatTimestamp } from "@/utils/api";
import clsx from "clsx";

interface TransactionDetailProps {
  transaction: Transaction;
  onClose: () => void;
}

export default function TransactionDetail({ transaction, onClose }: TransactionDetailProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const fields: { label: string; value: string }[] = [
    { label: "Transaction ID", value: transaction.id },
    { label: "Amount", value: formatCurrency(transaction.amount, transaction.currency) },
    { label: "Status", value: transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1) },
    { label: "Cardholder", value: transaction.cardholderName },
    { label: "Card", value: `•••• •••• •••• ${transaction.cardLast4}` },
    { label: "Attempts", value: `${transaction.attempts} of 3` },
    { label: "Timestamp", value: formatTimestamp(transaction.timestamp) },
    ...(transaction.reason ? [{ label: "Failure Reason", value: transaction.reason }] : []),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-detail-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md bg-carbon border border-muted/40 rounded-2xl shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-muted/30">
          <h2 id="tx-detail-title" className="text-snow font-semibold">Transaction Details</h2>
          <button
            ref={closeRef}
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-graphite flex items-center justify-center
                       text-dim hover:text-snow hover:bg-slate transition-colors
                       focus:outline-none focus:ring-1 focus:ring-gold/40"
            aria-label="Close details"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-0 divide-y divide-muted/20">
          {fields.map(({ label, value }) => (
            <div key={label} className="flex justify-between items-start py-3 gap-4">
              <span className="text-dim text-xs uppercase tracking-wider shrink-0">{label}</span>
              <span
                className={clsx(
                  "text-sm text-right break-all max-w-[60%]",
                  label === "Transaction ID" ? "font-mono text-silver text-xs" : "text-snow",
                  label === "Status" && transaction.status === "success" && "text-emerald",
                  label === "Status" && transaction.status === "failed" && "text-crimson",
                  label === "Status" && transaction.status === "timeout" && "text-amber",
                  label === "Failure Reason" && "text-crimson/80"
                )}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        <div className="p-5 border-t border-muted/30">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-graphite border border-muted/60 text-silver
                       hover:border-gold/40 hover:text-snow font-medium transition-all duration-200
                       focus:outline-none focus:ring-1 focus:ring-gold/40"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
