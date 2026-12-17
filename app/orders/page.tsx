"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export default function OrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [localHistory, setLocalHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  async function loadOrders(p: string) {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ phone: p }),
      });

      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    try {
      const hist = JSON.parse(localStorage.getItem("kaunjika_orders") || "[]");
      if (Array.isArray(hist)) setLocalHistory(hist);
    } catch { }

    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data?.user || null;
      if (!u) {
        const saved = localStorage.getItem("kaunjika_last_phone") || "";
        if (saved) {
          setPhone(saved);
          loadOrders(saved);
        }
        return;
      }

      setIsLoggedIn(true);

      const { data: prof } = await supabase
        .from("profiles")
        .select("phone")
        .eq("id", u.id)
        .maybeSingle();

      const p =
        prof?.phone || localStorage.getItem("kaunjika_last_phone") || "";
      if (p) setPhone(p);
      await loadOrders(p);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          ORDER HISTORY
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          My Orders
        </h1>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-10">
        {!isLoggedIn && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders(phone);
            }}
            className="flex gap-2 mb-8"
          >
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number (0986 182 630)"
              className="flex-1 border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none"
            />
            <button className="bg-[#2B2118] text-[#F5F1EA] px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest">
              Load
            </button>
          </form>
        )}

        {loading && <p className="text-sm text-[#7A6B5D]">Loading orders...</p>}

        {orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-white rounded-2xl border border-[#EAE2D6] p-4"
              >
                <div className="flex justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-bold text-sm">{o.payment_ref}</p>
                    <p className="text-xs text-[#7A6B5D]">
                      {new Date(o.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs font-bold uppercase text-[#2E5B00]">
                    {o.status}
                  </span>
                </div>
                <p className="text-xs mt-2 text-[#5A4A3A]">
                  Items:{" "}
                  {(o.items || []).map((i: any) => i.name).join(", ")}
                </p>
                <p className="text-sm font-semibold mt-1">
                  MWK {Number(o.total_amount).toLocaleString()}
                </p>
                <Link
                  href={`/track?q=${encodeURIComponent(o.payment_ref)}`}
                  className="inline-block mt-2 text-[11px] uppercase tracking-widest underline"
                >
                  Track Order
                </Link>
              </div>
            ))}
          </div>
        ) : localHistory.length > 0 ? (
          <div className="space-y-4">
            <p className="text-xs text-[#7A6B5D] mb-2">
              Saved on this device:
            </p>
            {localHistory.map((o: any) => (
              <div
                key={o.ref}
                className="bg-white rounded-2xl border border-[#EAE2D6] p-4"
              >
                <p className="font-bold text-sm">{o.ref}</p>
                <p className="text-xs text-[#7A6B5D]">
                  {new Date(o.createdAt).toLocaleString()}
                </p>
                <p className="text-xs mt-1">{o.address}</p>
                <p className="text-sm font-semibold mt-1">
                  MWK {Number(o.total).toLocaleString()}
                </p>
                <p className="text-xs text-[#2E5B00] font-bold uppercase mt-1">
                  {o.status}
                </p>
                <Link
                  href={`/track?q=${encodeURIComponent(o.ref)}`}
                  className="inline-block mt-2 text-[11px] uppercase tracking-widest underline"
                >
                  Track Order
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#7A6B5D]">No orders yet.</p>
        )}
      </section>
    </div>
  );
}