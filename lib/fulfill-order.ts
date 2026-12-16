import { createClient } from "@supabase/supabase-js";
import { sendOrderNotifications } from "@/lib/notify-server";

export async function fulfillOrder(paymentRef: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return { ok: false, reason: "SUPABASE_SERVICE_ROLE_KEY missing" };
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: order, error } = await admin
    .from("orders")
    .select("*")
    .eq("payment_ref", paymentRef)
    .maybeSingle();

  if (error || !order) {
    return { ok: false, reason: "Order not found" };
  }

  const items = Array.isArray(order.items) ? order.items : [];

  // Only permanently mark purchased items as SOLD (not shoot rentals)
  const purchaseIds = items
    .filter((i: any) => i.orderType !== "shoot_rental")
    .map((i: any) => i.productId)
    .filter(Boolean);

  await admin
    .from("orders")
    .update({
      status: "paid",
      payment_status: "paid_100_percent_upfront",
      updated_at: new Date().toISOString(),
    })
    .eq("payment_ref", paymentRef);

  if (purchaseIds.length > 0) {
    await admin
      .from("products")
      .update({ status: "sold" })
      .in("id", purchaseIds);

    await admin
      .from("product_variants")
      .update({ stock_quantity: 0 })
      .in("product_id", purchaseIds);
  }

  // Increment promo usage if a promo code was applied
  if (order.promo_code) {
    try {
      const { data: promo } = await admin
        .from("promo_codes")
        .select("id, used_count")
        .ilike("code", order.promo_code)
        .maybeSingle();

      if (promo) {
        await admin
          .from("promo_codes")
          .update({ used_count: Number(promo.used_count || 0) + 1 })
          .eq("id", promo.id);
      }
    } catch {}
  }

  try {
    await sendOrderNotifications(order as any, "paid");
  } catch {}

  return { ok: true, markedSold: purchaseIds.length };
}