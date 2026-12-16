"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export interface ProductVariant {
  id: string;
  size?: string | null;
  color?: string | null;
  sku?: string | null;
  stock_quantity: number;
}

export interface ShopProduct {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  category: string;
  price: number;
  image_urls: string[];
  status: "draft" | "active" | "sold" | "archived";
  sold_at?: string | null;
  created_at?: string;
  product_variants?: ProductVariant[];
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80";

function timeAgo(dateStr?: string | null) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export default function ShopCard({ product }: { product: ShopProduct }) {
  const [, setTick] = useState(0);

  // Re-render every minute so "Sold 5 mins ago" updates live
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const variants = product.product_variants || [];
  const totalStock =
    variants.length > 0
      ? variants.reduce((sum, v) => sum + (v.stock_quantity || 0), 0)
      : 1;

  const isSold = product.status === "sold" || totalStock <= 0;
  const isAvailable = product.status === "active" && totalStock > 0;

  const imageUrl =
    product.image_urls && product.image_urls.length > 0
      ? product.image_urls[0]
      : FALLBACK_IMG;

  const firstVariant = variants[0];
  const sizeLabel = firstVariant?.size || null;
  const colorLabel = firstVariant?.color || null;

  const soldText =
    isSold && product.sold_at
      ? `Sold ${timeAgo(product.sold_at)}`
      : "Sold";

  return (
    <article className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-[#EAE2D6] shadow-sm hover:shadow-md transition-all">
      <Link
        href={`/shop/${product.slug || product.id}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F1EA] block"
      >
        <span className="absolute top-3 left-3 z-10 bg-[#2B2118] text-[#F5F1EA] text-[10px] tracking-[0.2em] uppercase font-semibold px-2.5 py-1 rounded-md">
          1 of 1
        </span>

        {isAvailable ? (
          <span className="absolute top-3 right-3 z-10 bg-[#B7F000] text-[#1A2400] text-[10px] tracking-[0.16em] uppercase font-bold px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1A2400] animate-pulse" />
            Available
          </span>
        ) : (
          <span className="absolute top-3 right-3 z-10 bg-[#8B2E2E] text-[#F5F1EA] text-[10px] tracking-[0.14em] uppercase font-bold px-2.5 py-1 rounded-md">
            {soldText}
          </span>
        )}

        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
          className={`w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 ${
            isSold ? "opacity-60 grayscale" : ""
          }`}
        />

        {isSold && (
          <div className="absolute inset-0 bg-[#2B2118]/45 flex items-center justify-center">
            <div className="text-center">
              <span className="border border-[#F5F1EA] text-[#F5F1EA] text-xs tracking-[0.3em] uppercase px-5 py-2 bg-[#2B2118]/80 inline-block">
                Sold
              </span>
              {product.sold_at && (
                <p className="text-[10px] text-[#F5F1EA]/85 mt-1.5 tracking-widest uppercase">
                  {timeAgo(product.sold_at)}
                </p>
              )}
            </div>
          </div>
        )}

        {!isSold && (
          <div className="absolute bottom-0 left-0 right-0 bg-[#2B2118]/90 text-[#F5F1EA] text-[11px] tracking-[0.2em] uppercase font-medium py-3.5 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-500">
            View Piece
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A7A6A]">
            {product.category}
            {sizeLabel ? ` · ${sizeLabel}` : ""}
            {colorLabel ? ` · ${colorLabel}` : ""}
          </p>

          <span
            className={`text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1 ${
              isAvailable ? "text-[#2E7D32]" : "text-[#8B2E2E]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isAvailable ? "bg-[#22C55E]" : "bg-[#8B2E2E]"
              }`}
            />
            {isAvailable ? "In Stock" : "Sold"}
          </span>
        </div>

        <Link href={`/shop/${product.slug || product.id}`}>
          <h3 className="font-serif-luxury text-lg text-[#2B2118] font-medium leading-snug group-hover:text-[#8C6D46] transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm font-semibold text-[#2B2118] mt-auto pt-2">
          MWK {Number(product.price).toLocaleString()}
        </p>
      </div>
    </article>
  );
}