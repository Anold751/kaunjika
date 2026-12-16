import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG · LEGAL
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Terms of Service
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          Last updated: 2026
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-[#3A2F25]">
        <p>
          By accessing or using KAUNJIKA PLUG you agree to these Terms. If you
          do not agree, please do not use the platform.
        </p>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            1. Products &amp; 1-of-1 Nature
          </h2>
          <p>
            KAUNJIKA PLUG sells curated second-hand garments. Every item is
            unique (1 of 1). Photos are taken as-is; minor signs of pre-loved
            wear may exist and are normal for second-hand clothing.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            2. 100% Upfront Payment
          </h2>
          <p>
            All purchases and video-shoot rentals require{" "}
            <strong>100% payment in-app upfront</strong>. No cash on delivery.
            Once payment is confirmed, the product is marked SOLD immediately.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            3. Video Shoot Rentals
          </h2>
          <p>
            Rented pieces are for scheduled video shoots, music videos, or
            editorial content only. The renter must return the item on the agreed
            date in the same condition. Late return attracts a daily penalty.
            Loss, burning, cutting, or permanent damage requires full replacement
            value.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            4. Promo Codes
          </h2>
          <p>
            Promo codes are subject to limits, minimum order amounts, and expiry
            dates shown at checkout. Abusive or fraudulent use may be cancelled.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            5. The PLUG Community
          </h2>
          <p>
            Access to The PLUG is unlocked after a paid purchase or paid shoot
            rental. Buyers may post fits, like, comment, and follow. You must not
            post offensive, misleading, or stolen content. We may remove content
            or suspend access that breaks these rules.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            6. Delivery
          </h2>
          <p>
            Free delivery applies in Lilongwe for orders above MWK 500,000.
            Delivery outside Lilongwe or below the threshold may carry a fee
            shown at checkout.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            7. Refunds &amp; Returns
          </h2>
          <p>
            See our{" "}
            <Link href="/refund-policy" className="underline font-semibold">
              Refund &amp; Rental Policy
            </Link>{" "}
            for full details.
          </p>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            href="/privacy-policy"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Privacy Policy
          </Link>
          <Link
            href="/refund-policy"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Refund &amp; Rental Policy
          </Link>
          <Link
            href="/faq"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            FAQ
          </Link>
        </div>
      </section>
    </div>
  );
}