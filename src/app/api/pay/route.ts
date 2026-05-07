import { NextRequest, NextResponse } from "next/server";

interface PaymentRequestBody {
  transactionId: string;
  amount: number;
  currency: string;
  cardholderName: string;
  attemptNumber: number;
}

const FAILURE_REASONS = [
  "Insufficient funds",
  "Card declined by issuer",
  "Invalid card details",
  "Card limit exceeded",
  "Transaction blocked by bank",
];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: PaymentRequestBody;
  try {
    body = (await request.json()) as PaymentRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { transactionId, amount, currency } = body;

  if (!transactionId || !amount || !currency) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const rand = Math.random();

  // ~15% timeout: respond after 8 seconds (frontend cancels at 6s)
  if (rand < 0.15) {
    await sleep(8000);
    return NextResponse.json({
      success: false,
      transactionId,
      status: "timeout",
      reason: "Gateway timeout",
      timestamp: new Date().toISOString(),
    });
  }

  // ~25% failure
  if (rand < 0.40) {
    await sleep(1500 + Math.random() * 500);
    const reason = FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
    return NextResponse.json(
      {
        success: false,
        transactionId,
        status: "failed",
        reason,
        timestamp: new Date().toISOString(),
      },
      { status: 402 }
    );
  }

  // ~60% success
  await sleep(1500 + Math.random() * 500);
  return NextResponse.json({
    success: true,
    transactionId,
    status: "success",
    timestamp: new Date().toISOString(),
  });
}
