"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export const dynamic = "force-dynamic";

function TrackContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [q, setQ] = useState(initialQ);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const runSearch = async (query: string) => {
    const value = query.trim();
    if (!value) return;
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: value }),
      });
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQ) runSearch(initialQ);
  }, [initialQ]);

  const steps = ["paid", "processing", "shipped", "delivered"];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          ORDER TRACKING
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Track Your Parcel
        </h1>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(q);
          }}
          className="flex gap-2 mb-8"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Enter Order Ref (KJ-xxxxxx) or phone number"
            className="flex-1 border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
          />
          <button
            type="submit"
            className="bg-[#2B2118] text-[#F5F1EA] px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest"
          >
            Track
          </button>
        </form>

        {loading && <p className="text-sm text-[#7A6B5D]">Searching orders...</p>}

        {searched && !loading && orders.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#EAE2D6] p-8 text-center">
            <p className="text-sm text-[#7A6B5D]">
              No order found. Check your Order Ref or phone number, or contact
              support on <strong>0986 182 630</strong>.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {orders.map((order) => {
            const currentIdx = steps.indexOf(order.status);
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#EAE2D6] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <p className="font-bold text-sm">{order.payment_ref}</p>
                    <p className="text-xs text-[#7A6B5D]">
                      {order.customer_name} · {order.phone || ""}
                    </p>
                  </div>
                  <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#B7F000]/30 text-[#2E5B00]">
                    {order.status}
                  </span>
                </div>

                <div className="text-xs text-[#5A4A3A] mb-3">
                  Total:{" "}
                  <strong>
                    MWK {Number(order.total_amount).toLocaleString()}
                  </strong>{" "}
                  · {order.district} · {order.area}
                </div>

                <div className="grid grid-cols-4 gap-2 mt-4">
                  {steps.map((step, idx) => {
                    const done =
                      currentIdx >= idx || order.status === "delivered";
                    return (
                      <div key={step} className="text-center">
                        <div
                          className={`w-6 h-6 mx-auto rounded-full mb-1 flex items-center justify-center text-[10px] font-bold ${
                            done
                              ? "bg-[#22C55E] text-white"
                              : "bg-[#EAE2D6] text-[#7A6B5D]"
                          }`}
                        >
                          {done ? "✓" : idx + 1}
                        </div>
                        <p className="text-[10px] uppercase tracking-wider text-[#5A4A3A]">
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {order.tracking_number && (
                  <p className="text-xs mt-3 text-[#5A4A3A]">
                    Tracking / Courier No:{" "}
                    <strong>{order.tracking_number}</strong>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/orders"
            className="text-xs uppercase tracking-widest underline"
          >
            View My Orders History
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2]" />}>
      <TrackContent />
    </Suspense>
  );
}