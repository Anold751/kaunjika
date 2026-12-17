"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  orderType?: "purchase" | "shoot_rental";
  image: string;
  size: string;
  color?: string;
  quantity: number;
}

function timeAgo(dateStr?: string | null) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function CartPage() {
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<CartItem[]>([]);
  const [unavailable, setUnavailable] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const alertedRef = useRef(false);
  const itemsRef = useRef<CartItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("kaunjika_cart") || "[]");
      if (Array.isArray(stored)) setItems(stored);
    } catch {
      setItems([]);
    }
    setLoaded(true);
  }, []);

  async function validateCart(currentItems: CartItem[]) {
    if (currentItems.length === 0) {
      setUnavailable({});
      return;
    }

    const ids = currentItems
      .map((i) => i.productId)
      .filter((id) => id && !id.startsWith("demo-"));

    if (ids.length === 0) {
      setUnavailable({});
      return;
    }

    // Select ONLY current columns (no reserved_until / reserved_by)
    const { data, error } = await supabase
      .from("products")
      .select("id, status, sold_at, product_variants(stock_quantity)")
      .in("id", ids);

    if (error) {
      // Do not mark items unavailable if the query itself failed
      console.error("Cart validation error:", error.message);
      setUnavailable({});
      return;
    }

    const map = new Map((data || []).map((p: any) => [p.id, p]));
    const bad: Record<string, string> = {};

    currentItems.forEach((item) => {
      if (item.productId.startsWith("demo-")) return;
      const p: any = map.get(item.productId);

      if (!p) {
        bad[item.productId] = "No longer available";
        return;
      }

      const stock = (p.product_variants || []).reduce(
        (sum: number, v: any) => sum + Number(v.stock_quantity || 0),
        0
      );

      if (p.status !== "active" || stock <= 0) {
        bad[item.productId] =
          p.status === "sold"
            ? `Sold${p.sold_at ? " " + timeAgo(p.sold_at) : ""}`
            : "No longer available";
      }
    });

    setUnavailable(bad);

    const badNames = currentItems
      .filter((i) => bad[i.productId])
      .map((i) => `${i.name} (${bad[i.productId]})`);

    if (badNames.length === 0) {
      alertedRef.current = false;
      return;
    }

    if (!alertedRef.current) {
      alertedRef.current = true;
      window.alert(
        `Some items in your bag are no longer available:\n- ${badNames.join(
          "\n- "
        )}`
      );
    }
  }

  useEffect(() => {
    if (!loaded) return;

    validateCart(itemsRef.current);

    const channel = supabase
      .channel("cart-availability-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => validateCart(itemsRef.current)
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "product_variants" },
        () => validateCart(itemsRef.current)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loaded, supabase]);

  const removeItem = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    itemsRef.current = next;
    localStorage.setItem("kaunjika_cart", JSON.stringify(next));
    window.dispatchEvent(new Event("kaunjika-cart-updated"));
    validateCart(next);
  };

  const subtotal = items.reduce((sum, item) => sum + Number(item.price), 0);
  const hasUnavailable = Object.keys(unavailable).length > 0;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA BAG
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Your Selection
        </h1>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-12">
        {items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#EAE2D6] p-8">
            <h2 className="font-serif-luxury text-2xl mb-2">Your bag is empty</h2>
            <p className="text-sm text-[#7A6B5D] mb-6">
              Every piece is 1-of-1. Buy it or book it for a video shoot (100% upfront in-app).
            </p>
            <Link
              href="/shop"
              className="inline-block bg-[#2B2118] text-[#F5F1EA] px-8 py-3.5 text-xs tracking-[0.2em] uppercase"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <>
            {hasUnavailable && (
              <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
                <p className="font-bold uppercase tracking-widest text-xs mb-1">
                  Availability Alert
                </p>
                <p>
                  Some 1-of-1 pieces in your bag were sold or are no longer available. Remove them to continue.
                </p>
                <ul className="mt-2 space-y-1 text-xs">
                  {items
                    .filter((i) => unavailable[i.productId])
                    .map((i) => (
                      <li key={i.productId}>
                        • <strong>{i.name}</strong> — {unavailable[i.productId]}
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-4">
                {items.map((item, idx) => {
                  const isRental = item.orderType === "shoot_rental";
                  const isBad = Boolean(unavailable[item.productId]);

                  return (
                    <div
                      key={`${item.productId}-${idx}`}
                      className={`bg-white rounded-2xl border p-4 flex gap-4 items-center ${isBad ? "border-red-300 opacity-80" : "border-[#EAE2D6]"
                        }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 rounded-xl object-cover bg-[#F5F1EA] shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${isRental
                              ? "bg-[#B7F000] text-[#1A2400]"
                              : "bg-[#2B2118] text-[#F5F1EA]"
                              }`}
                          >
                            {isRental ? "Shoot Rental" : "Buy 1 of 1"}
                          </span>
                          {isBad && (
                            <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-red-600 text-white">
                              {unavailable[item.productId]}
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/shop/${item.slug || item.productId}`}
                          className="font-serif-luxury text-lg font-medium hover:text-[#8C6D46]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] uppercase tracking-widest text-[#7A6B5D] mt-1">
                          {item.size ? item.size : "Standard"} {item.color ? `· ${item.color}` : ""}
                        </p>
                        <p className="text-sm font-semibold mt-2">
                          MWK {Number(item.price).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(idx)}
                        className="text-xs uppercase tracking-widest text-[#8B2E2E] hover:underline px-2"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-4">
                <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sticky top-28">
                  <h3 className="font-serif-luxury text-2xl mb-4">Summary</h3>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[#7A6B5D]">Items</span>
                    <span>{items.length}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-4 pb-4 border-b border-[#EAE2D6]">
                    <span className="text-[#7A6B5D]">Lilongwe Delivery</span>
                    <span className="text-[#5A4A3A] text-right">
                      {subtotal >= 500000 ? "FREE above MWK 500k" : "Fee at checkout"}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold mb-6">
                    <span>Pay 100% Now</span>
                    <span>MWK {subtotal.toLocaleString()}</span>
                  </div>

                  {hasUnavailable ? (
                    <button
                      disabled
                      className="block w-full text-center bg-gray-300 text-gray-500 py-4 text-xs tracking-[0.22em] uppercase font-semibold cursor-not-allowed"
                    >
                      Remove Unavailable Items
                    </button>
                  ) : (
                    <Link
                      href="/checkout"
                      className="block w-full text-center bg-[#2B2118] text-[#F5F1EA] py-4 text-xs tracking-[0.22em] uppercase font-semibold hover:bg-[#4A3E33] transition-all"
                    >
                      Proceed to Checkout
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}