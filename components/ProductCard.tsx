import Link from "next/link";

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

export default function ShopCard({ product }: { product: ShopProduct }) {
    const isSold = product.status === "sold";
    const imageUrl =
        product.image_urls && product.image_urls.length > 0
            ? product.image_urls[0]
            : FALLBACK_IMG;

    const firstVariant = product.product_variants?.[0];
    const sizeLabel = firstVariant?.size || null;
    const colorLabel = firstVariant?.color || null;

    return (
        <article className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-[#EAE2D6] shadow-sm hover:shadow-md transition-all">
            <Link
                href={`/shop/${product.slug || product.id}`}
                className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F1EA] block"
            >
                {/* 1 of 1 Badge */}
                <span className="absolute top-3 left-3 z-10 bg-[#2B2118] text-[#F5F1EA] text-[10px] tracking-[0.2em] uppercase font-semibold px-2.5 py-1 rounded-md">
                    1 of 1
                </span>

                <img
                    src={imageUrl}
                    alt={product.name}
                    onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className={`w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 ${isSold ? "opacity-60 grayscale" : ""
                        }`}
                />

                {/* Sold Overlay (visible for 24h per your RLS policy) */}
                {isSold && (
                    <div className="absolute inset-0 bg-[#2B2118]/45 flex items-center justify-center">
                        <span className="border border-[#F5F1EA] text-[#F5F1EA] text-xs tracking-[0.3em] uppercase px-5 py-2 bg-[#2B2118]/80">
                            Sold
                        </span>
                    </div>
                )}

                {!isSold && (
                    <div className="absolute bottom-0 left-0 right-0 bg-[#2B2118]/90 text-[#F5F1EA] text-[11px] tracking-[0.2em] uppercase font-medium py-3.5 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                        View Piece
                    </div>
                )}
            </Link>

            <div className="p-4 flex flex-col flex-1">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A7A6A] mb-1">
                    {product.category}
                    {sizeLabel ? ` · Size ${sizeLabel}` : ""}
                    {colorLabel ? ` · ${colorLabel}` : ""}
                </p>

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