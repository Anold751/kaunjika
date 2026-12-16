import Link from "next/link";
import Navbar from "@/components/Navbar";

const faqs = [
  {
    q: "What is KAUNJIKA PLUG?",
    a: "KAUNJIKA PLUG is a Malawian online store selling curated 1-of-1 second-hand fashion pieces. Each item is unique and available once, with the option to buy it or rent it for a video shoot.",
  },
  {
    q: "Why is every piece 1 of 1?",
    a: "We sell pre-loved garments, so every item is inspected and photographed as-is. Once a piece sells, it is marked SOLD and never restocked.",
  },
  {
    q: "How do I pay?",
    a: "All orders and shoot rentals require 100% upfront payment in-app. You can pay using Airtel Money, TNM Mpamba, bank transfer, or PayChangu (card/mobile money) once approved.",
  },
  {
    q: "Can I pay cash on delivery?",
    a: "No. Because every piece is 1 of 1, we require 100% upfront payment to reserve and mark your item SOLD.",
  },
  {
    q: "How does video shoot rental work?",
    a: "Choose 'Borrow for Video Shoot' on any available product, pay 100% upfront, and choose your shoot date. Return the item in the same condition. Late returns incur a daily penalty, and damage/loss requires full replacement value.",
  },
  {
    q: "What is The PLUG?",
    a: "The PLUG is our private community for verified KAUNJIKA buyers. After a completed purchase or paid shoot rental, you can post your outfits, follow buyers, like, and comment.",
  },
  {
    q: "Do I need an account to buy?",
    a: "No. You can check out as a guest. After payment, you can create an account with the same email so your order is linked automatically, and you can track future orders.",
  },
  {
    q: "How do I track my order?",
    a: "Use /track and enter your Order Reference (KJ-xxxxxx) or your phone number. You can also view all orders under /orders or /account.",
  },
  {
    q: "Do you deliver outside Lilongwe?",
    a: "Yes. Delivery in Lilongwe is FREE for orders above MWK 500,000 (otherwise MWK 15,000). Delivery outside Lilongwe is MWK 25,000.",
  },
  {
    q: "How do I contact support?",
    a: "Call or WhatsApp 0986 182 630 or email care@kaunjika.mw. Hours: Mon–Sat, 10AM–7PM.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA PLUG · HELP
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Frequently Asked Questions
        </h1>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12 space-y-3">
        {faqs.map((item, idx) => (
          <details
            key={idx}
            className="group bg-white border border-[#EAE2D6] rounded-2xl px-5 py-4"
          >
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm font-semibold text-[#2B2118]">
              {item.q}
              <span className="text-[#8C6D46] text-lg group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <p className="mt-3 text-xs leading-relaxed text-[#5A4A3A]">
              {item.a}
            </p>
          </details>
        ))}

        <div className="pt-6 text-center">
          <p className="text-xs text-[#7A6B5D] mb-3">
            Still need help? Talk to us on WhatsApp 0986 182 630.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-[#2B2118] text-[#F5F1EA] px-8 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
}