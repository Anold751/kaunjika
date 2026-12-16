import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG · SUPPORT
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Contact Us
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          We are here to help with orders, sizes, rentals, and The PLUG.
        </p>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* WhatsApp */}
        <div className="bg-white border border-[#EAE2D6] rounded-2xl p-6">
          <p className="text-[10px] uppercase tracking-widest text-[#8C6D46] font-bold mb-1">
            Fastest Support
          </p>
          <h2 className="font-serif-luxury text-2xl font-semibold mb-2">
            WhatsApp / Call
          </h2>
          <p className="text-sm text-[#5A4A3A] mb-4">
            Ask about sizes, shoot rentals, deliveries, or payments.
          </p>
          <a
            href="https://wa.me/265986182630?text=Hello%20KAUNJIKA%20PLUG%2C%20I%20need%20help"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-[#B7F000] text-[#1A2400] px-6 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest"
          >
            Chat on WhatsApp · 0986 182 630
          </a>
          <p className="text-xs text-[#7A6B5D] mt-3">
            Mon–Sat · 10:00 AM – 7:00 PM
          </p>
        </div>

        {/* Email */}
        <div className="bg-white border border-[#EAE2D6] rounded-2xl p-6">
          <p className="text-[10px] uppercase tracking-widest text-[#8C6D46] font-bold mb-1">
            Email
          </p>
          <h2 className="font-serif-luxury text-2xl font-semibold mb-2">
            care@kaunjika.mw
          </h2>
          <p className="text-sm text-[#5A4A3A] mb-4">
            Send receipts questions, refund requests, or partnership inquiries.
          </p>
          <a
            href="mailto:care@kaunjika.mw"
            className="inline-block bg-[#2B2118] text-[#F5F1EA] px-6 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest"
          >
            Email Support
          </a>
        </div>

        {/* Quick links */}
        <div className="md:col-span-2 bg-white border border-[#EAE2D6] rounded-2xl p-6">
          <h2 className="font-serif-luxury text-2xl font-semibold mb-4">
            Quick Help
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-semibold uppercase tracking-widest">
            <Link
              href="/faq"
              className="bg-[#FAF7F2] border border-[#EAE2D6] rounded-xl p-4 text-center hover:border-[#2B2118]"
            >
              FAQ
            </Link>
            <Link
              href="/track"
              className="bg-[#FAF7F2] border border-[#EAE2D6] rounded-xl p-4 text-center hover:border-[#2B2118]"
            >
              Track Order
            </Link>
            <Link
              href="/refund-policy"
              className="bg-[#FAF7F2] border border-[#EAE2D6] rounded-xl p-4 text-center hover:border-[#2B2118]"
            >
              Refund Policy
            </Link>
            <Link
              href="/shipping-policy"
              className="bg-[#FAF7F2] border border-[#EAE2D6] rounded-xl p-4 text-center hover:border-[#2B2118]"
            >
              Delivery Info
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}