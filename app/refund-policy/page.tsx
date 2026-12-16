import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG POLICIES
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Refund, Return &amp; Rental Policy
        </h1>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-[#3A2F25]">
        <p>
          KAUNJIKA PLUG sells unique <strong>1-of-1 second-hand garments</strong> and offers
          <strong> video-shoot rentals</strong> with <strong>100% upfront in-app payment</strong>.
        </p>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">1. 1-of-1 Second-Hand Sales</h2>
          <p>
            All sales of 1-of-1 pieces are final because each item is unique and cannot be resold as new.
            Please review photos, measurements and condition before paying.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">2. Damaged or Wrong Item</h2>
          <p>
            If your parcel arrives damaged or you receive the wrong piece, contact us on
            <strong> 0986 182 630</strong> (call/WhatsApp) or <strong>care@kaunjika.mw</strong> within
            <strong> 24 hours of delivery</strong> with photos/video. We will arrange a replacement if
            available or a full refund.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">3. Video Shoot Rentals</h2>
          <p>
            Rental fees are <strong>non-refundable once confirmed and paid 100% upfront</strong>.
            If you cancel at least <strong>48 hours before</strong> your scheduled shoot, you may reschedule once.
            Late returns attract a daily penalty. Loss, burning, cutting or permanent damage requires
            full replacement value.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">4. Failed or Duplicate Payments</h2>
          <p>
            If PayChangu deducts money but your order is not confirmed, contact us with your
            transaction reference. Verified failed or duplicate charges are refunded within
            <strong> 5–7 business days</strong>.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">5. Refund Method</h2>
          <p>
            Approved refunds are processed back through PayChangu to the original payment method.
            You will receive an email or WhatsApp notification when the refund is initiated and completed.
          </p>
        </div>

        <div className="pt-4">
          <Link
            href="/shop"
            className="inline-block bg-[#2B2118] text-[#F5F1EA] px-8 py-4 text-xs tracking-[0.2em] uppercase"
          >
            Back to Shop
          </Link>
        </div>
      </section>
    </div>
  );
}