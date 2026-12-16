type NotifyOrder = {
  payment_ref: string;
  customer_name: string;
  email?: string | null;
  whatsapp_phone?: string | null;
  phone?: string | null;
  total_amount: number;
  items?: any[];
  status?: string;
};

function normalizeWhatsApp(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("265")) return digits;
  if (digits.startsWith("0")) return "265" + digits.slice(1);
  return digits;
}

export async function sendOrderNotifications(
  order: NotifyOrder,
  event: "paid" | "processing" | "shipped" | "delivered" = "paid"
) {
  const logs: string[] = [];

  // Email via Resend (if key added)
  if (order.email && process.env.RESEND_API_KEY) {
    try {
      const subject =
        event === "paid"
          ? `Receipt ${order.payment_ref} — KAUNJIKA PLUG`
          : `Order ${order.payment_ref} Update — ${event.toUpperCase()}`;
      const html = `
        <div style="font-family:Arial,sans-serif;background:#F5F1EA;padding:24px;color:#2B2118">
          <h2 style="font-family:Georgia,serif">KAUNJIKA PLUG</h2>
          <p>Hello ${order.customer_name},</p>
          <p>Your order <strong>${order.payment_ref}</strong> status: <strong>${event.toUpperCase()}</strong></p>
          <p>Total: <strong>MWK ${Number(order.total_amount).toLocaleString()}</strong></p>
          <p>Items: ${(order.items || []).map((i: any) => `${i.name} (${i.orderType === "shoot_rental" ? "Shoot Rental" : "Buy 1-of-1"})`).join(", ")}</p>
          <p>Support / WhatsApp: <strong>0986 182 630</strong></p>
        </div>
      `;
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "KAUNJIKA PLUG <onboarding@resend.dev>",
          to: [order.email],
          subject,
          html,
        }),
      });
      logs.push("email_sent");
    } catch {
      logs.push("email_failed");
    }
  } else {
    logs.push("email_skipped");
  }

  // WhatsApp Cloud API (if keys added)
  const wa = order.whatsapp_phone || order.phone;
  if (wa && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    try {
      const text =
        event === "paid"
          ? `KAUNJIKA PLUG: Payment 100% received for ${order.payment_ref}. Total MWK ${Number(order.total_amount).toLocaleString()}. Your order is confirmed. Support 0986 182 630.`
          : `KAUNJIKA PLUG: Order ${order.payment_ref} is now ${event.toUpperCase()}. Support 0986 182 630.`;
      await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: normalizeWhatsApp(wa),
            type: "text",
            text: { body: text },
          }),
        }
      );
      logs.push("whatsapp_sent");
    } catch {
      logs.push("whatsapp_failed");
    }
  } else {
    logs.push("whatsapp_skipped");
  }

  return logs;
}