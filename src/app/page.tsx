"use client";
import { useEffect, useState } from "react";
import { usePaymentStore } from "@/store/paymentStore";
import { usePaymentForm } from "@/hooks/usePaymentForm";
import { usePayment } from "@/hooks/usePayment";
import CardPreview from "@/components/CardPreview";
import PaymentForm from "@/components/PaymentForm";
import StatusScreen from "@/components/StatusScreen";
import TransactionHistory from "@/components/TransactionHistory";
import TransactionDetail from "@/components/TransactionDetail";
import { Transaction } from "@/types";

export default function HomePage() {
  const store = usePaymentStore();
  const form = usePaymentForm();
  const { pay } = usePayment();
  const [showHistory, setShowHistory] = useState(false);
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);

  // Load persisted transactions on mount
  useEffect(() => {
    store.initFromStorage();
  }, []);

  const isIdle = store.status === "idle";
  const isProcessing = store.status === "processing";
  const isResult = ["success", "failed", "timeout"].includes(store.status);

  const currentTransaction = store.currentTransactionId
    ? store.transactions.find((t) => t.id === store.currentTransactionId) ?? null
    : null;

  const handleSubmit = async () => {
    if (!form.isValid || isProcessing) return;
    form.touchAll();
    await pay(form.form, form.cardType);
  };

  const handleRetry = async () => {
    if (store.currentAttempt >= store.maxAttempts) return;
    await pay(form.form, form.cardType, store.currentTransactionId ?? undefined);
  };

  const handleNewPayment = () => {
    store.resetPayment();
    form.resetForm();
  };

  return (
    <div className="min-h-screen bg-obsidian relative overflow-x-hidden">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(201,168,76,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(201,168,76,0.5) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, #C9A84C, transparent 70%)" }}
      />

      {/* Header */}
      <header className="relative z-10 border-b border-muted/20 bg-carbon/60 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-gold" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
              </svg>
            </div>
            <span className="text-snow font-semibold tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
              SecurePay
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory((v) => !v)}
              className="relative flex items-center gap-2 px-3 py-2 rounded-lg text-dim hover:text-snow
                         hover:bg-graphite border border-transparent hover:border-muted/40 transition-all duration-200
                         text-sm focus:outline-none focus:ring-1 focus:ring-gold/40"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" ry="1" />
              </svg>
              <span className="hidden sm:inline">History</span>
              {store.transactions.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold text-obsidian rounded-full text-[10px] font-bold flex items-center justify-center">
                  {store.transactions.length > 9 ? "9+" : store.transactions.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          {/* Left: Payment section */}
          <div className={`flex-1 ${showHistory ? "lg:max-w-[calc(60%-24px)]" : ""}`}>
            {/* Hero text */}
            {isIdle && (
              <div className="mb-8 animate-fade-in">
                <p className="text-gold text-xs uppercase tracking-[0.3em] font-medium mb-2">
                  Payment Gateway
                </p>
                <h1 className="text-snow text-3xl sm:text-4xl font-semibold leading-tight"
                  style={{ fontFamily: "var(--font-display)" }}>
                  Secure Checkout
                </h1>
                <p className="text-dim text-sm mt-2">
                  Fast, encrypted, and reliable payment processing
                </p>
              </div>
            )}

            {/* Card preview */}
            {(isIdle || isProcessing) && (
              <div className="mb-8">
                <CardPreview
                  form={form.form}
                  cardType={form.cardType}
                  showCvv={form.showCvv}
                />
              </div>
            )}

            {/* Form or Status */}
            <div className="bg-carbon/80 backdrop-blur-sm border border-muted/30 rounded-2xl p-5 sm:p-6 shadow-xl">
              {(isIdle || isProcessing) && (
                <PaymentForm
                  form={form.form}
                  errors={form.errors}
                  touched={form.touched}
                  cardType={form.cardType}
                  showCvv={form.showCvv}
                  setShowCvv={form.setShowCvv}
                  isValid={form.isValid}
                  isSubmitting={isProcessing}
                  currentAttempt={store.currentAttempt}
                  maxAttempts={store.maxAttempts}
                  onFieldChange={form.updateField}
                  onFieldBlur={form.blurField}
                  onSubmit={handleSubmit}
                />
              )}

              {isResult && (
                <StatusScreen
                  status={store.status}
                  transaction={currentTransaction}
                  errorMessage={store.errorMessage}
                  currentAttempt={store.currentAttempt}
                  maxAttempts={store.maxAttempts}
                  onRetry={handleRetry}
                  onNewPayment={handleNewPayment}
                />
              )}
            </div>
          </div>

          {/* Right: History panel */}
          {showHistory && (
            <div className="lg:w-[380px] animate-slide-up">
              <div className="bg-carbon/80 backdrop-blur-sm border border-muted/30 rounded-2xl p-5 sm:p-6 shadow-xl sticky top-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-snow font-semibold">Transaction History</h2>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="text-dim hover:text-snow transition-colors lg:hidden"
                    aria-label="Close history"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
                <TransactionHistory
                  transactions={store.transactions}
                  onSelect={(tx) => setDetailTx(tx)}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Transaction detail modal */}
      {detailTx && (
        <TransactionDetail transaction={detailTx} onClose={() => setDetailTx(null)} />
      )}
    </div>
  );
}
