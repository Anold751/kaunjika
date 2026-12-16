import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG · DELIVERY
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Shipping &amp; Delivery Policy
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          Malawi-wide delivery · Free in Lilongwe above MWK 500,000
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-[#3A2F25]">
        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            1. Delivery Fee
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Lilongwe:</strong> FREE for orders above MWK 500,000.
              Otherwise MWK 15,000.
            </li>
            <li>
              <strong>Outside Lilongwe:</strong> MWK 25,000 flat fee.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            2. Delivery Time
          </h2>
          <p>
            Orders inside Lilongwe are usually delivered within 24–48 hours
            after payment confirmation. Orders outside Lilongwe are delivered via
            courier and may take 2–5 business days.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            3. Google Map Pin 📍
          </h2>
          <p>
            During checkout you can pin your exact location using the Google Map
            Pin button or paste a Google Maps link. This helps our courier reach
            you quickly and accurately.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            4. Tracking &amp; Updates
          </h2>
          <p>
            You will receive WhatsApp/email updates when your order is paid,
            packed, shipped, and delivered. You can also track your parcel any
            time at{" "}
            <Link href="/track" className="underline font-semibold">
              /track
            </Link>{" "}
            using your order reference (KJ-xxxxxx) or phone number.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            5. Failed Delivery
          </h2>
          <p>
            If the courier cannot reach you on the provided phone/WhatsApp
            number, delivery may be rescheduled. Repeated failed deliveries may
            attract an extra courier fee.
          </p>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            href="/track"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Track Order
          </Link>
          <Link
            href="/refund-policy"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Refund Policy
          </Link>
          <Link
            href="/contact"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
}