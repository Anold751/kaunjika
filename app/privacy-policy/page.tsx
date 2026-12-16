import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG · LEGAL
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          Last updated: 2026
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12 space-y-6 text-sm leading-relaxed text-[#3A2F25]">
        <p>
          KAUNJIKA PLUG respects your privacy. This policy explains what we
          collect, why, and how we protect your data when you buy, rent, or use
          The PLUG community.
        </p>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            1. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Your name, phone number, and WhatsApp number</li>
            <li>Email address (for receipts and account login)</li>
            <li>Delivery address, area, landmark, and Google Map pin location</li>
            <li>Order details, payment reference, and order history</li>
            <li>Photos, videos, captions, likes, comments, and follows in The PLUG</li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Process your 100% upfront payment and confirm your order</li>
            <li>Deliver parcels in Malawi and share updates via WhatsApp / email</li>
            <li>Verify buyers to unlock The PLUG community</li>
            <li>Prevent fraud, duplicates, and abuse of promotions</li>
            <li>Provide customer support on 0986 182 630</li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            3. Payments
          </h2>
          <p>
            Payments are processed by our payment partner PayChangu and mobile
            money/bank providers. We do not store full card details or mobile
            money PINs. We only store the transaction reference and payment
            status.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            4. Sharing With Third Parties
          </h2>
          <p>
            We share the minimum necessary data with delivery couriers (your
            name, phone, address, and map pin) and with our payment and
            notification providers (PayChangu, email/WhatsApp APIs).
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            5. Data Retention &amp; Security
          </h2>
          <p>
            Your data is stored securely in Supabase with Row Level Security
            rules. You can request deletion of your account data by contacting
            us on WhatsApp 0986 182 630 or care@kaunjika.mw.
          </p>
        </div>

        <div>
          <h2 className="font-serif-luxury text-2xl mb-2">
            6. Your Rights
          </h2>
          <p>
            You may ask us to update or delete your personal details, or request
            a copy of the order history linked to your email/phone.
          </p>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            href="/terms"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Terms of Service
          </Link>
          <Link
            href="/refund-policy"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Refund &amp; Rental Policy
          </Link>
          <Link
            href="/contact"
            className="underline text-xs uppercase tracking-widest font-semibold"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}