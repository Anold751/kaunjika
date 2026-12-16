import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function normalizePhone(p: string) {
  return p.replace(/\D/g, "");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const q = String(body.q || "").trim();
    if (!q || q.length < 4) {
      return NextResponse.json({ orders: [] });
    }

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );

    const isRef = /^KJ-/i.test(q);
    const digits = normalizePhone(q);

    let query = admin
      .from("orders")
      .select(
        "id, payment_ref, customer_name, phone, status, total_amount, created_at, district, area, landmark, tracking_number, has_shoot_rental, shoot_date, shoot_time, items"
      )
      .order("created_at", { ascending: false })
      .limit(10);

    if (isRef) {
      query = query.eq("payment_ref", q.toUpperCase());
    } else if (digits.length >= 9) {
      query = query.or(`phone.eq.${digits},whatsapp_phone.eq.${digits}`);
    } else {
      return NextResponse.json({ orders: [] });
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ orders: [] });

    return NextResponse.json({ orders: data || [] });
  } catch {
    return NextResponse.json({ orders: [] });
  }
}