import { NextResponse } from "next/server";
import { fulfillOrder } from "@/lib/fulfill-order";

export async function POST(req: Request) {
  // When PayChangu is live, only the webhook should fulfill orders
  if (process.env.NEXT_PUBLIC_PAYCHANGU_READY === "true") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { payment_ref } = await req.json();
  if (!payment_ref) {
    return NextResponse.json({ error: "Missing payment_ref" }, { status: 400 });
  }

  const result = await fulfillOrder(payment_ref);
  return NextResponse.json(result);
}