"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import ShopCard, { ShopProduct } from "@/components/ShopCard";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES = ["All", "Women", "Men", "Accessories", "Footwear"];

const DEMO_PRODUCTS: ShopProduct[] = [
  {
    id: "demo-1",
    name: "Sculpted Wool Coat",
    slug: "sculpted-wool-coat",
    price: 95000,
    category: "Women",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
    ],
    product_variants: [
      { id: "v1", size: "M", color: "Obsidian", stock_quantity: 1 },
    ],
  },
  {
    id: "demo-2",
    name: "Vintage Oversized Blazer",
    slug: "vintage-oversized-blazer",
    price: 65000,
    category: "Men",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
    ],
    product_variants: [
      { id: "v2", size: "L", color: "Charcoal", stock_quantity: 1 },
    ],
  },
  {
    id: "demo-3",
    name: "Structured Leather Tote",
    slug: "structured-leather-tote",
    price: 48000,
    category: "Accessories",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80",
    ],
    product_variants: [
      { id: "v3", size: "One Size", color: "Tan", stock_quantity: 1 },
    ],
  },
  {
    id: "demo-4",
    name: "Low-Profile Sneakers",
    slug: "low-profile-sneakers",
    price: 52000,
    category: "Footwear",
    status: "active",
    image_urls: [
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80",
    ],
    product_variants: [
      { id: "v4", size: "42", color: "Bone", stock_quantity: 1 },
    ],
  },
];

function ShopSkeleton() {
  return (
    <div className="rounded-2xl border border-[#EAE2D6] bg-white overflow-hidden">
      <div className="aspect-[3/4] skeleton" />
      <div className="p-4 space-y-2.5">
        <div className="h-2.5 w-1/2 rounded skeleton" />
        <div className="h-4 w-4/5 rounded skeleton" />
        <div className="h-4 w-1/3 rounded skeleton" />
      </div>
    </div>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialQuery = searchParams.get("q") || "";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const [products, setProducts] = useState<ShopProduct[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("kaunjika_products_cache");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return DEMO_PRODUCTS;
  });

  const [initialLoading, setInitialLoading] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try {
        if (sessionStorage.getItem("kaunjika_products_cache")) return false;
      } catch {}
    }
    return true;
  });

  useEffect(() => {
    const paramCat = searchParams.get("category");
    if (paramCat) setSelectedCategory(paramCat);

    const paramQ = searchParams.get("q");
    if (paramQ !== null) setSearchQuery(paramQ);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    // Safety timer so skeleton never stays forever
    const safety = setTimeout(() => {
      if (active) setInitialLoading(false);
    }, 1400);

    async function loadProducts() {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*, product_variants(*)")
          .in("status", ["active", "sold"])
          .order("created_at", { ascending: false });

        if (active && !error && data && data.length > 0) {
          setProducts(data as ShopProduct[]);
          try {
            sessionStorage.setItem(
              "kaunjika_products_cache",
              JSON.stringify(data)
            );
          } catch {}
        }
      } catch {
      } finally {
        if (active) setInitialLoading(false);
        clearTimeout(safety);
      }
    }

    loadProducts();

    const channel = supabase
      .channel("shop-products-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => loadProducts()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "product_variants" },
        () => loadProducts()
      )
      .subscribe();

    return () => {
      active = false;
      clearTimeout(safety);
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = products.filter((p) => {
    const matchesCategory =
      selectedCategory === "All" ||
      p.category?.toLowerCase() === selectedCategory.toLowerCase();

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG ARCHIVE
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold mb-2">
          Curated 1-of-1 Pieces
        </h1>
        <p className="text-sm text-[#F5F1EA]/75 max-w-md mx-auto">
          Every garment is unique, inspected, and available to buy or rent for video shoots.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="max-w-xl mx-auto mb-6">
          <div className="flex items-center gap-3 bg-white border border-[#EAE2D6] rounded-full px-5 py-3 shadow-sm">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#7A6B5D"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pieces by name or category..."
              className="flex-1 bg-transparent outline-none text-sm text-[#2B2118] placeholder-[#8A7A6A]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-[#7A6B5D] hover:text-[#2B2118]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full text-xs tracking-[0.18em] uppercase font-medium transition-all ${
                  active
                    ? "bg-[#2B2118] text-[#F5F1EA]"
                    : "bg-white text-[#5A4A3A] border border-[#EAE2D6] hover:border-[#2B2118]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {initialLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ShopSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="font-serif-luxury text-2xl mb-2">
              No matching pieces
            </h2>
            <p className="text-sm text-[#7A6B5D] mb-6">
              Try another keyword or category.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="inline-block bg-[#2B2118] text-[#F5F1EA] px-6 py-3 text-xs tracking-[0.2em] uppercase"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((product) => (
              <ShopCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <p className="text-center text-[11px] text-[#7A6B5D] mt-10">
          Support / WhatsApp: <strong>0986 182 630</strong> · Free Lilongwe delivery above MWK 500,000
        </p>
      </section>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2]" />}>
      <ShopContent />
    </Suspense>
  );
}