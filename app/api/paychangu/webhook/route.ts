import { NextResponse } from "next/server";
import crypto from "crypto";
import { fulfillOrder } from "@/lib/fulfill-order";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("signature") || "";

  if (process.env.PAYCHANGU_WEBHOOK_SECRET) {
    const expected = crypto
      .createHmac("sha256", process.env.PAYCHANGU_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (signature && signature !== expected) {
      return new NextResponse("Invalid signature", { status: 403 });
    }
  }

  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const txRef = payload.tx_ref || payload.data?.tx_ref;
  if (!txRef) {
    return NextResponse.json({ error: "Missing tx_ref" }, { status: 400 });
  }

  let paid = false;
  let amount = 0;

  if (process.env.PAYCHANGU_SECRET_KEY) {
    const verifyRes = await fetch(
      `https://api.paychangu.com/verify-payment/${txRef}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYCHANGU_SECRET_KEY}`,
        },
      }
    );
    const verify = await verifyRes.json();
    paid = verify?.status === "success" || verify?.data?.status === "success";
    amount = Number(verify?.data?.amount || verify?.amount || 0);
  }

  if (!paid) {
    return NextResponse.json({ received: true, paid: false });
  }

  const result = await fulfillOrder(txRef);

  return NextResponse.json({
    received: true,
    paid: true,
    tx_ref: txRef,
    amount,
    result,
  });
}