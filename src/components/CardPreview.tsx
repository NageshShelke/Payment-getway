"use client";
import { CardFormData, CardType } from "@/types";
import { maskCardNumber } from "@/utils/validation";

interface CardPreviewProps {
  form: CardFormData;
  cardType: CardType;
  showCvv: boolean;
}

function CardLogo({ cardType }: { cardType: CardType }) {
  if (cardType === "visa") {
    return (
      <span className="text-white font-bold text-xl tracking-widest italic" style={{ fontFamily: "serif" }}>
        VISA
      </span>
    );
  }
  if (cardType === "mastercard") {
    return (
      <div className="flex items-center gap-0">
        <div className="w-8 h-8 rounded-full bg-red-500 opacity-90" />
        <div className="w-8 h-8 rounded-full bg-yellow-400 opacity-90 -ml-4" />
      </div>
    );
  }
  if (cardType === "amex") {
    return (
      <div className="flex flex-col items-center leading-none">
        <span className="text-white font-black text-xs tracking-widest">AMERICAN</span>
        <span className="text-white font-black text-xs tracking-widest">EXPRESS</span>
      </div>
    );
  }
  return (
    <div className="w-10 h-7 rounded bg-white/20 border border-white/30 flex items-center justify-center">
      <div className="w-6 h-4 rounded-sm bg-white/30" />
    </div>
  );
}

function ChipIcon() {
  return (
    <svg viewBox="0 0 40 30" className="w-10 h-8" fill="none">
      <rect x="0" y="0" width="40" height="30" rx="4" fill="#C9A84C" opacity="0.9" />
      <rect x="14" y="0" width="2" height="30" fill="#A07830" opacity="0.5" />
      <rect x="24" y="0" width="2" height="30" fill="#A07830" opacity="0.5" />
      <rect x="0" y="10" width="40" height="2" fill="#A07830" opacity="0.5" />
      <rect x="0" y="18" width="40" height="2" fill="#A07830" opacity="0.5" />
      <rect x="12" y="8" width="16" height="14" rx="2" fill="#E8C96B" opacity="0.8" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 text-white/60" fill="currentColor">
      <path d="M1 9C1 9 5 5 12 5C19 5 23 9 23 9L20.5 11.5C20.5 11.5 17.5 8.5 12 8.5C6.5 8.5 3.5 11.5 3.5 11.5L1 9Z" />
      <path d="M5.5 13.5C5.5 13.5 8 11 12 11C16 11 18.5 13.5 18.5 13.5L16 16C16 16 14.5 14.5 12 14.5C9.5 14.5 8 16 8 16L5.5 13.5Z" />
      <circle cx="12" cy="19" r="2" />
    </svg>
  );
}

const CARD_GRADIENTS: Record<CardType, string> = {
  visa: "from-[#1a237e] via-[#283593] to-[#3949ab]",
  mastercard: "from-[#1a1a2e] via-[#16213e] to-[#0f3460]",
  amex: "from-[#2d5016] via-[#1b6ca8] to-[#0a3d62]",
  unknown: "from-[#1C1C27] via-[#2A2A3A] to-[#1C1C27]",
};

export default function CardPreview({ form, cardType, showCvv }: CardPreviewProps) {
  const displayNumber = form.cardNumber
    ? maskCardNumber(form.cardNumber)
    : cardType === "amex"
    ? "•••• •••••• •••••"
    : "•••• •••• •••• ••••";

  const displayName = form.cardholderName.toUpperCase() || "YOUR NAME";
  const displayExpiry = form.expiry || "MM/YY";
  const gradient = CARD_GRADIENTS[cardType];

  return (
    <div className="relative w-full max-w-sm mx-auto" style={{ perspective: "1000px" }}>
      {/* Glow effect */}
      <div
        className="absolute inset-0 rounded-2xl blur-2xl opacity-30 transition-all duration-500"
        style={{
          background:
            cardType === "visa"
              ? "radial-gradient(ellipse, #3949ab, transparent)"
              : cardType === "mastercard"
              ? "radial-gradient(ellipse, #e53935, transparent)"
              : cardType === "amex"
              ? "radial-gradient(ellipse, #1b6ca8, transparent)"
              : "radial-gradient(ellipse, #C9A84C, transparent)",
        }}
      />

      {/* Card */}
      <div
        className={`relative bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-2xl transition-all duration-500`}
        style={{
          aspectRatio: "1.586",
          boxShadow: "0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
        }}
      >
        {/* Holographic shimmer */}
        <div
          className="absolute inset-0 rounded-2xl opacity-20"
          style={{
            background:
              "linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%)",
            backgroundSize: "200% 200%",
          }}
        />

        {/* Pattern overlay */}
        <div
          className="absolute inset-0 rounded-2xl opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(255,255,255,0.3) 10px,
              rgba(255,255,255,0.3) 11px
            )`,
          }}
        />

        {/* Top row */}
        <div className="relative flex justify-between items-start mb-6">
          <ChipIcon />
          <WifiIcon />
        </div>

        {/* Card number */}
        <div className="relative mb-4">
          <p
            className="text-white/90 font-mono tracking-[0.2em] text-lg transition-all duration-300"
            style={{ fontFamily: "'DM Mono', monospace", letterSpacing: "0.15em" }}
          >
            {showCvv
              ? (cardType === "amex" ? "•••• •••••• •••••" : "•••• •••• •••• ••••")
              : displayNumber}
          </p>
        </div>

        {/* CVV overlay when focused */}
        {showCvv && (
          <div className="absolute inset-0 rounded-2xl flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="text-center">
              <p className="text-white/60 text-xs mb-1 tracking-widest uppercase">CVV</p>
              <p className="text-white font-mono text-2xl tracking-[0.5em]">
                {"•".repeat(form.cvv.length || (cardType === "amex" ? 4 : 3))}
              </p>
            </div>
          </div>
        )}

        {/* Bottom row */}
        <div className="relative flex justify-between items-end">
          <div>
            <p className="text-white/40 text-[9px] uppercase tracking-widest mb-0.5">Card Holder</p>
            <p
              className="text-white font-medium text-sm tracking-wider truncate max-w-[160px] transition-all duration-200"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              {displayName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-white/40 text-[9px] uppercase tracking-widest mb-0.5">Expires</p>
            <p className="text-white font-mono text-sm transition-all duration-200">{displayExpiry}</p>
          </div>
        </div>

        {/* Logo */}
        <div className="absolute top-5 right-6">
          <CardLogo cardType={cardType} />
        </div>
      </div>

      {/* Card type badge */}
      {cardType !== "unknown" && (
        <div className="mt-3 flex justify-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-graphite border border-muted text-silver text-xs tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-gold" />
            {cardType.charAt(0).toUpperCase() + cardType.slice(1)} detected
          </span>
        </div>
      )}
    </div>
  );
}
