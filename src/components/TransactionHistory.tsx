"use client";
import { Transaction } from "@/types";
import { formatCurrency, formatTimestamp } from "@/utils/api";
import { usePaymentStore } from "@/store/paymentStore";
import clsx from "clsx";

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelect: (t: Transaction) => void;
}

function StatusBadge({ status }: { status: Transaction["status"] }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
        status === "success" && "bg-emerald/10 text-emerald border border-emerald/20",
        status === "failed" && "bg-crimson/10 text-crimson border border-crimson/20",
        status === "timeout" && "bg-amber/10 text-amber border border-amber/20"
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status === "success" ? "Success" : status === "failed" ? "Failed" : "Timeout"}
    </span>
  );
}

export default function TransactionHistory({ transactions, onSelect }: TransactionHistoryProps) {
  const { clearHistory } = usePaymentStore();

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="w-14 h-14 rounded-full bg-graphite border border-muted/40 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-7 h-7 text-muted" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" ry="1" />
          </svg>
        </div>
        <div>
          <p className="text-silver text-sm font-medium">No transactions yet</p>
          <p className="text-dim text-xs mt-0.5">Your payment history will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-silver text-xs uppercase tracking-wider font-medium">
          {transactions.length} Transaction{transactions.length !== 1 ? "s" : ""}
        </h3>
        <button
          onClick={() => {
            if (window.confirm("Clear all transaction history?")) clearHistory();
          }}
          className="text-dim text-xs hover:text-crimson transition-colors"
        >
          Clear all
        </button>
      </div>

      <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
        {transactions.map((tx) => (
          <button
            key={tx.id}
            onClick={() => onSelect(tx)}
            className="w-full text-left p-4 rounded-xl bg-graphite/60 border border-muted/30
                       hover:border-gold/30 hover:bg-graphite transition-all duration-200
                       focus:outline-none focus:ring-1 focus:ring-gold/40 group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={tx.status} />
                  {tx.attempts > 1 && (
                    <span className="text-dim text-xs">• {tx.attempts} attempts</span>
                  )}
                </div>
                <p className="text-snow font-semibold text-sm">
                  {formatCurrency(tx.amount, tx.currency)}
                </p>
                <p className="text-dim text-xs mt-0.5 truncate">
                  {tx.cardholderName} · •••• {tx.cardLast4}
                </p>
                <p className="text-dim/60 text-xs mt-0.5">{formatTimestamp(tx.timestamp)}</p>
              </div>
              <div className="shrink-0 text-muted group-hover:text-gold/60 transition-colors">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            {tx.reason && tx.status !== "success" && (
              <p className="text-crimson/70 text-xs mt-2 truncate">↳ {tx.reason}</p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
