"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

function SuccessContent() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref") || "";
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!ref) {
        setLoading(false);
        return;
      }
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("orders")
          .select("*")
          .eq("payment_ref", ref)
          .maybeSingle();

        if (data) {
          setOrder(data);
          if (data.status === "paid" || data.payment_status === "paid_100_percent_upfront") {
            localStorage.setItem("kaunjika_plug_unlocked", "true");
          }
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [ref]);

  return (
    <div className="min-h-screen bg-[#241D18] text-[#F5F1EA]">
      <Navbar />
      <div className="max-w-xl mx-auto px-6 pt-36 pb-20 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B7F000] text-[#1A2400] text-[10px] tracking-[0.2em] uppercase font-bold mb-6">
          Order Status
        </span>
        <h1 className="font-serif-luxury text-4xl font-semibold mb-3">
          {loading ? "Checking payment..." : "Thank You"}
        </h1>
        <p className="text-sm text-[#F5F1EA]/70 mb-2">
          Reference: <strong className="text-white">{ref || "—"}</strong>
        </p>
        <p className="text-sm text-[#F5F1EA]/70 mb-8">
          Status: <strong className="text-[#B7F000]">{order?.status || "pending confirmation"}</strong>
          <br />
          Support / WhatsApp: <strong>0986 182 630</strong>
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/plug" className="bg-[#B7F000] text-[#1A2400] px-8 py-4 text-xs tracking-[0.2em] uppercase font-bold">
            Enter The PLUG
          </Link>
          <Link href={`/track?q=${encodeURIComponent(ref)}`} className="border border-white/25 px-8 py-4 text-xs tracking-[0.2em] uppercase">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#241D18]" />}>
      <SuccessContent />
    </Suspense>
  );
}