import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function normalizePhone(p: string) {
  return p.replace(/\D/g, "");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = normalizePhone(String(body.phone || ""));
    const token = (req.headers.get("authorization") || "").replace(
      "Bearer ",
      ""
    );

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );

    let userId: string | null = null;
    if (token) {
      const { data: userData } = await admin.auth.getUser(token);
      userId = userData?.user?.id || null;
    }

    if (!userId && phone.length < 9) {
      return NextResponse.json({ orders: [] });
    }

    let query = admin
      .from("orders")
      .select(
        "id, payment_ref, customer_name, status, total_amount, created_at, district, area, items, tracking_number, has_shoot_rental, shoot_date, shoot_time"
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (userId && phone.length >= 9) {
      query = query.or(
        `user_id.eq.${userId},phone.eq.${phone},whatsapp_phone.eq.${phone}`
      );
    } else if (userId) {
      query = query.eq("user_id", userId);
    } else {
      query = query.or(`phone.eq.${phone},whatsapp_phone.eq.${phone}`);
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ orders: [] });

    return NextResponse.json({ orders: data || [] });
  } catch {
    return NextResponse.json({ orders: [] });
  }
}