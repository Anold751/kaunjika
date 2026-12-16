import { NextResponse } from "next/server";

export async function POST(req: Request) {
  if (!process.env.PAYCHANGU_SECRET_KEY) {
    return NextResponse.json(
      { error: "PayChangu not configured yet. Add PAYCHANGU_SECRET_KEY when approved." },
      { status: 503 }
    );
  }

  const { amount, email, firstname, lastname, tx_ref } = await req.json();

  const res = await fetch("https://api.paychangu.com/payment", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYCHANGU_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: String(amount),
      currency: "MWK",
      email,
      first_name: firstname,
      last_name: lastname,
      tx_ref,
      callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/paychangu/webhook`,
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/order/success?ref=${tx_ref}`,
      customization: {
        title: "KAUNJIKA PLUG",
        description: `Order ${tx_ref}`,
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data.message || "PayChangu initiation failed" },
      { status: 400 }
    );
  }

  return NextResponse.json({
    checkout_url: data?.data?.checkout_url,
    tx_ref,
  });
}