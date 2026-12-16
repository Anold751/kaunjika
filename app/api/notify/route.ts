import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendOrderNotifications } from "@/lib/notify-server";

export async function POST(req: Request) {
  try {
    const token = (req.headers.get("authorization") || "").replace(
      "Bearer ",
      ""
    );
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );

    const { data: userData, error: userError } = await admin.auth.getUser(token);
    if (userError || !userData?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (roleRow?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const order = body.order;
    const event = body.event || "paid";
    if (!order) {
      return NextResponse.json({ error: "Missing order" }, { status: 400 });
    }

    const logs = await sendOrderNotifications(order, event);
    return NextResponse.json({ ok: true, logs });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "Notify failed" },
      { status: 500 }
    );
  }
}