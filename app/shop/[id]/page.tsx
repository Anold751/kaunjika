"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ShopProduct, ProductVariant } from "@/components/ShopCard";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80";

const DEMO_PRODUCTS: ShopProduct[] = [
  {
    id: "demo-1",
    name: "Sculpted Wool Coat",
    slug: "sculpted-wool-coat",
    description:
      "A double-faced wool coat with a sculpted shoulder and concealed placket. Timeless silhouette in excellent pre-loved condition.",
    price: 95000,
    category: "Women",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80",
    ],
    product_variants: [
      { id: "v1", size: "M", color: "Obsidian", stock_quantity: 1 },
    ],
  },
  {
    id: "demo-2",
    name: "Vintage Oversized Blazer",
    slug: "vintage-oversized-blazer",
    description:
      "Relaxed 90s tailoring blazer in charcoal wool blend. Padded shoulders, statement lapels.",
    price: 65000,
    category: "Men",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80",
    ],
    product_variants: [
      { id: "v2", size: "L", color: "Charcoal", stock_quantity: 1 },
    ],
  },
  {
    id: "demo-3",
    name: "Structured Leather Tote",
    slug: "structured-leather-tote",
    description:
      "Minimal tan leather tote with gold-tone hardware and spacious interior. Everyday luxury.",
    price: 48000,
    category: "Accessories",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80",
    ],
    product_variants: [
      { id: "v3", size: "One Size", color: "Tan", stock_quantity: 1 },
    ],
  },
  {
    id: "demo-4",
    name: "Low-Profile Sneakers",
    slug: "low-profile-sneakers",
    description:
      "Clean bone-white low-top leather sneakers. Versatile streetwear staple.",
    price: 52000,
    category: "Footwear",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=80",
    ],
    product_variants: [
      { id: "v4", size: "42", color: "Bone", stock_quantity: 1 },
    ],
  },
];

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

export default function ProductDetailPage() {
  const params = useParams();
  const identifier = decodeURIComponent(String(params?.id || ""));

  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariant | null>(null);
  const [mode, setMode] = useState<"buy" | "rent">("buy");
  const [added, setAdded] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    async function fetchProduct() {
      if (!identifier) return;
      setLoading(true);

      try {
        const supabase = createClient();

        let { data } = await supabase
          .from("products")
          .select("*, product_variants(*)")
          .eq("slug", identifier)
          .maybeSingle();

        if (!data) {
          const isUuid =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
              identifier
            );
          if (isUuid) {
            const res = await supabase
              .from("products")
              .select("*, product_variants(*)")
              .eq("id", identifier)
              .maybeSingle();
            data = res.data;
          }
        }

        if (data) {
          const prod = data as ShopProduct;
          setProduct(prod);
          if (prod.product_variants && prod.product_variants.length > 0) {
            setSelectedVariant(prod.product_variants[0]);
          }
        } else {
          const demo = DEMO_PRODUCTS.find(
            (p) => p.slug === identifier || p.id === identifier
          );
          setProduct(demo || null);
          if (demo?.product_variants?.[0]) {
            setSelectedVariant(demo.product_variants[0]);
          }
        }
      } catch {
        const demo = DEMO_PRODUCTS.find(
          (p) => p.slug === identifier || p.id === identifier
        );
        setProduct(demo || null);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [identifier]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`product-realtime-${identifier}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        (payload) => {
          const row: any = payload.new;
          if (!row) return;
          setProduct((prev) => {
            if (!prev) return prev;
            const match = row.id === prev.id || row.slug === identifier;
            if (!match) return prev;
            return {
              ...prev,
              status: row.status,
              sold_at: row.sold_at,
              price: row.price,
              name: row.name,
              description: row.description,
              image_urls: row.image_urls || prev.image_urls,
            };
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "product_variants" },
        async () => {
          try {
            const { data } = await supabase
              .from("products")
              .select("*, product_variants(*)")
              .or(`slug.eq.${identifier},id.eq.${identifier}`)
              .maybeSingle();
            if (data) {
              setProduct(data as ShopProduct);
              const variants = (data as ShopProduct).product_variants || [];
              if (variants.length > 0) setSelectedVariant(variants[0]);
            }
          } catch {}
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [identifier]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
        <Navbar />
        <div className="pt-40 pb-24 text-center text-sm text-[#7A6B5D]">
          Loading piece...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
        <Navbar />
        <div className="pt-40 pb-24 max-w-xl mx-auto text-center px-6">
          <h1 className="font-serif-luxury text-4xl mb-3">Piece Not Found</h1>
          <p className="text-sm text-[#7A6B5D] mb-8">
            This item may have been archived or is no longer available.
          </p>
          <Link
            href="/shop"
            className="inline-block bg-[#2B2118] text-[#F5F1EA] px-8 py-3.5 text-xs tracking-[0.2em] uppercase"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const variants = product.product_variants || [];
  const totalStock =
    variants.length > 0
      ? variants.reduce((sum, v) => sum + (v.stock_quantity || 0), 0)
      : 1;

  const isSold = product.status === "sold" || totalStock <= 0;
  const isAvailable = product.status === "active" && totalStock > 0;

  const shootRentalFee = Math.max(
    15000,
    Math.round(Number(product.price) * 0.3)
  );
  const payableNow = mode === "rent" ? shootRentalFee : Number(product.price);

  const images =
    product.image_urls && product.image_urls.length > 0
      ? product.image_urls
      : [FALLBACK_IMG];

  const soldTimeLabel =
    isSold && product.sold_at ? `Sold ${timeAgo(product.sold_at)}` : "Sold";

  const handleAddToBag = () => {
    if (isSold) return;

    try {
      const existing = JSON.parse(
        localStorage.getItem("kaunjika_cart") || "[]"
      );
      const alreadyInCart = Array.isArray(existing)
        ? existing.some(
            (i: any) =>
              i.productId === product.id &&
              i.orderType ===
                (mode === "rent" ? "shoot_rental" : "purchase")
          )
        : false;

      if (alreadyInCart) {
        toast("This item is already in your bag.", "info");
        return;
      }

      const newItem = {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: payableNow,
        originalPrice: Number(product.price),
        orderType: mode === "rent" ? "shoot_rental" : "purchase",
        image: images[0],
        size: selectedVariant?.size || "One Size",
        color: selectedVariant?.color || "",
        quantity: 1,
      };
      localStorage.setItem(
        "kaunjika_cart",
        JSON.stringify([...existing, newItem])
      );
      window.dispatchEvent(new Event("kaunjika-cart-updated"));
      setAdded(true);
      toast(
        mode === "rent"
          ? "Shoot rental added to bag — pay 100% upfront"
          : "Added to bag — pay 100% upfront",
        "success"
      );
      setTimeout(() => setAdded(false), 2500);
    } catch {
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <div className="pt-28 pb-6 px-6 max-w-7xl mx-auto text-[11px] tracking-[0.2em] uppercase text-[#7A6B5D] flex items-center gap-2">
        <Link href="/" className="hover:text-[#2B2118]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#2B2118]">
          Shop
        </Link>
        <span>/</span>
        <span className="text-[#2B2118] font-medium truncate">
          {product.name}
        </span>
      </div>

      <section className="max-w-7xl mx-auto px-6 pb-40 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-[#F5F1EA] border border-[#EAE2D6]">
            <img
              src={images[activeImage] || FALLBACK_IMG}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMG;
              }}
              className={`w-full h-full object-cover object-center ${
                isSold ? "opacity-65 grayscale" : ""
              }`}
            />

            <span className="absolute top-4 left-4 bg-[#2B2118] text-[#F5F1EA] text-[10px] tracking-[0.25em] uppercase font-semibold px-3 py-1.5 rounded-md">
              1 of 1 Piece
            </span>

            {isAvailable && (
              <span className="absolute top-4 right-4 bg-[#B7F000] text-[#1A2400] text-[10px] tracking-[0.2em] uppercase font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5 shadow">
                <span className="w-2 h-2 rounded-full bg-[#1A2400] animate-pulse" />
                Available · 100% Upfront
              </span>
            )}

            {isSold && (
              <div className="absolute inset-0 bg-[#2B2118]/45 flex items-center justify-center">
                <div className="text-center">
                  <span className="border border-[#F5F1EA] text-[#F5F1EA] text-sm tracking-[0.35em] uppercase px-8 py-3 bg-[#2B2118]/85 inline-block">
                    Sold
                  </span>
                  {product.sold_at && (
                    <p className="text-[11px] text-[#F5F1EA]/85 mt-2 tracking-widest uppercase">
                      {timeAgo(product.sold_at)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === idx
                      ? "border-[#2B2118]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-2">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#8C6D46] font-medium">
              {product.category} · KAUNJIKA ARCHIVE
            </p>

            <span
              className={`text-[10px] tracking-[0.18em] uppercase font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                isAvailable
                  ? "bg-[#B7F000]/30 text-[#2E5B00] border border-[#65A30D]"
                  : "bg-[#8B2E2E]/15 text-[#8B2E2E] border border-[#8B2E2E]/40"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isAvailable ? "bg-[#22C55E] animate-pulse" : "bg-[#8B2E2E]"
                }`}
              />
              {isAvailable ? "Available" : soldTimeLabel}
            </span>
          </div>

          <h1 className="font-serif-luxury text-3xl md:text-5xl font-semibold text-[#2B2118] leading-tight mb-4">
            {product.name}
          </h1>

          <div className="flex items-baseline gap-3 mb-4">
            <p className="text-2xl font-semibold text-[#2B2118]">
              MWK {Number(product.price).toLocaleString()}
            </p>
            <span className="text-xs text-[#7A6B5D]">
              Full Ownership (1 of 1)
            </span>
          </div>

          {/* BUY vs BORROW */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            <button
              type="button"
              onClick={() => setMode("buy")}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                mode === "buy"
                  ? "bg-[#2B2118] text-[#F5F1EA] border-[#2B2118]"
                  : "bg-white text-[#2B2118] border-[#EAE2D6]"
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-widest">
                Buy &amp; Own
              </p>
              <p className="text-[10px] opacity-75 mt-1">
                MWK {Number(product.price).toLocaleString()} · 100% Upfront
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("rent")}
              disabled={isSold}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                mode === "rent"
                  ? "bg-[#B7F000] text-[#1A2400] border-[#B7F000]"
                  : "bg-white text-[#2B2118] border-[#EAE2D6]"
              } ${isSold ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              <p className="text-[11px] font-bold uppercase tracking-widest">
                Borrow for Video Shoot
              </p>
              <p className="text-[10px] opacity-80 mt-1 font-semibold">
                MWK {shootRentalFee.toLocaleString()} · 100% Upfront
              </p>
            </button>
          </div>

          {/* POLICY BOX */}
          <div
            className={`mb-6 rounded-2xl border p-4 text-xs space-y-1.5 ${
              mode === "rent"
                ? "border-[#B7F000] bg-[#B7F000]/15 text-[#2B2118]"
                : "border-[#EAE2D6] bg-white text-[#5A4A3A]"
            }`}
          >
            <p className="font-bold uppercase tracking-widest text-[#1A2400] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#1A2400]" />
              {mode === "rent"
                ? "Video Shoot / Borrow Policy"
                : "Upfront Payment Policy"}
            </p>

            {mode === "rent" ? (
              <>
                <p>
                  • <strong>100% payment required in-app upfront</strong> before
                  booking is confirmed.
                </p>
                <p>
                  • Strictly for video shoots, music videos, or editorial content
                  (24–48 hrs).
                </p>
                <p>
                  • Must be returned in same condition; late return attracts a
                  daily penalty.
                </p>
                <p>
                  • Damage, loss, or permanent stains require full replacement
                  value.
                </p>
              </>
            ) : (
              <>
                <p>
                  • <strong>100% payment is required in-app upfront</strong> to
                  reserve this 1-of-1 piece.
                </p>
                <p>
                  • No cash on delivery. Once paid, the item is locked for you
                  and marked SOLD.
                </p>
                <p>
                  • Free delivery in Lilongwe on orders above MWK 500,000.
                </p>
              </>
            )}
          </div>

          <div className="w-16 h-[1px] bg-[#C9B18C] mb-6" />

          <p className="text-sm leading-relaxed text-[#5A4A3A] mb-8">
            {product.description ||
              "Curated second-hand piece inspected for quality. Unique 1-of-1 garment available only on KAUNJIKA PLUG."}
          </p>

          {variants.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] tracking-[0.22em] uppercase text-[#5A4A3A] font-semibold">
                  Available Size / Variant
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isAvailable ? "text-[#2E7D32]" : "text-[#8B2E2E]"
                  }`}
                >
                  {isAvailable
                    ? `${selectedVariant?.stock_quantity ?? 1} in stock`
                    : "Out of stock"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {variants.map((v) => {
                  const active = selectedVariant?.id === v.id;
                  const out = v.stock_quantity <= 0 || isSold;
                  return (
                    <button
                      key={v.id}
                      disabled={out}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-5 py-3 rounded-xl border text-xs tracking-[0.14em] uppercase font-medium transition-all ${
                        active
                          ? "bg-[#2B2118] text-[#F5F1EA] border-[#2B2118]"
                          : "bg-white text-[#2B2118] border-[#D8CEBE] hover:border-[#2B2118]"
                      } ${out ? "opacity-40 line-through cursor-not-allowed" : ""}`}
                    >
                      {[v.size, v.color].filter(Boolean).join(" · ") ||
                        "Standard"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="hidden lg:flex flex-col gap-3 mb-8">
            <button
              onClick={handleAddToBag}
              disabled={isSold}
              className={`w-full py-4 px-6 text-xs tracking-[0.25em] uppercase font-semibold transition-all ${
                isSold
                  ? "bg-[#7A6B5D]/40 text-white cursor-not-allowed"
                  : added
                  ? "bg-[#3E5C1E] text-white"
                  : mode === "rent"
                  ? "bg-[#B7F000] text-[#1A2400] hover:brightness-105"
                  : "bg-[#2B2118] text-[#F5F1EA] hover:bg-[#4A3E33]"
              }`}
            >
              {isSold
                ? soldTimeLabel.toUpperCase()
                : added
                ? "Added to Bag ✓"
                : mode === "rent"
                ? `Pay 100% & Book Shoot — MWK ${shootRentalFee.toLocaleString()}`
                : `Pay 100% Upfront & Buy — MWK ${Number(
                    product.price
                  ).toLocaleString()}`}
            </button>

            <Link
              href="/cart"
              className="w-full py-4 px-6 text-center text-xs tracking-[0.25em] uppercase font-medium border border-[#2B2118]/30 text-[#2B2118] hover:border-[#2B2118] transition-all"
            >
              View Bag &amp; Checkout
            </Link>
          </div>

          <div className="border-t border-[#EAE2D6] pt-6 space-y-4 text-xs text-[#5A4A3A]">
            <div className="flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] mt-1.5 shrink-0" />
              <p>
                <strong className="text-[#2B2118]">
                  1-of-1 Authenticity:
                </strong>{" "}
                Every pre-loved piece is inspected and photographed as-is.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-[#C9B18C] mt-1.5 shrink-0" />
              <p>
                <strong className="text-[#2B2118]">Lilongwe Delivery:</strong>{" "}
                Free delivery around Lilongwe on orders above MWK 500,000.
                Outside Lilongwe calculated at checkout.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-[#C9B18C] mt-1.5 shrink-0" />
              <p>
                <strong className="text-[#2B2118]">
                  Support 0986 182 630:
                </strong>{" "}
                Call or WhatsApp for sizing/rental questions. Unlock The PLUG
                after payment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MOBILE STICKY BAR (sits above bottom nav) */}
      <div className="lg:hidden fixed bottom-14 left-0 right-0 z-30 px-4">
        <div className="bg-[#241D18]/95 backdrop-blur-md text-[#F5F1EA] rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl border border-white/10">
          <div className="flex-1 min-w-0">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#C9B18C]">
              {mode === "rent" ? "Shoot Rental" : "1 of 1 · Buy"}
            </p>
            <p className="text-sm font-semibold truncate">
              MWK {payableNow.toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMode(mode === "buy" ? "rent" : "buy")}
            disabled={isSold}
            className="px-3 py-2.5 rounded-xl border border-white/25 text-[10px] uppercase tracking-widest font-bold"
          >
            {mode === "buy" ? "🎥 Rent" : "🛍 Buy"}
          </button>

          <button
            type="button"
            onClick={handleAddToBag}
            disabled={isSold}
            className={`px-4 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest ${
              isSold
                ? "bg-white/20 text-white/60 cursor-not-allowed"
                : added
                ? "bg-[#3E5C1E] text-white"
                : "bg-[#B7F000] text-[#1A2400]"
            }`}
          >
            {isSold ? "Sold" : added ? "Added ✓" : mode === "rent" ? "Book Shoot" : "Add to Bag"}
          </button>
        </div>
      </div>
    </div>
  );
}