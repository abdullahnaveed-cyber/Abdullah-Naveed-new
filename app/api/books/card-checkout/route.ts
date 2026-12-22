import { NextResponse } from "next/server";
import { cardPaymentsConfigured } from "@/lib/books";
// Card checkout structure: activates only when Safepay merchant keys are set
// (SAFEPAY_PUBLIC_KEY / SAFEPAY_SECRET_KEY / SAFEPAY_ENV). Until Abdullah
// provides merchant keys this returns a clear disabled response — it never
// fakes a successful payment. Customers pay via Sadapay/Nayapay/JazzCash
// transfer + payment request in the meantime.
export async function POST() {
  if (!cardPaymentsConfigured)
    return NextResponse.json({ error: "card payments not configured", message: "Card payment is coming soon. Please pay via Sadapay, Nayapay or JazzCash transfer and submit the payment request." }, { status: 501 });
  return NextResponse.json({ error: "provider integration pending final merchant setup" }, { status: 501 });
}
