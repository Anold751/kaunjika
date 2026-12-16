"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import ReviewsSlider from "@/components/ReviewsSlider";

export default function Home() {
  const categories = [
    {
      title: "Women",
      image: "/cat-women.png",
      fallback:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
      href: "/shop?category=Women",
    },
    {
      title: "Men",
      image: "/cat-men.png",
      fallback:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80",
      href: "/shop?category=Men",
    },
    {
      title: "Accessories",
      image: "/cat-accessories.png",
      fallback:
        "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80",
      href: "/shop?category=Accessories",
    },
    {
      title: "Footwear",
      image: "/cat-footwear.png",
      fallback:
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=700&q=80",
      href: "/shop?category=Footwear",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative min-h-[92vh] bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] flex flex-col justify-between pt-28 pb-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_65%_35%,rgba(201,177,140,0.22),transparent_55%)]" />

        <div className="relative flex-1 flex items-center justify-center px-4">
          <div className="relative w-full max-w-6xl flex items-center justify-center">
            <h1 className="font-serif-luxury select-none text-[22vw] md:text-[19vw] leading-none tracking-tight flex items-center justify-center">
              <span className="text-outline-white">S</span>
              <span className="text-[#F5F1EA]/85">T</span>
              <span className="text-half-fade">Y</span>
              <span className="text-outline-white">L</span>
              <span className="text-outline-white">E</span>
            </h1>

            <div className="absolute bottom-[-30px] md:bottom-[-60px] right-[8%] md:right-[18%] w-[230px] sm:w-[300px] md:w-[380px] h-[360px] md:h-[520px] pointer-events-none z-10 flex items-end justify-center">
              <img
                src="/hero-model.png"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80";
                  e.currentTarget.className =
                    "w-full h-full object-cover object-top rounded-b-2xl drop-shadow-2xl";
                }}
                alt="KAUNJIKA Style"
                className="w-full h-full object-contain object-bottom drop-shadow-2xl"
              />
            </div>

            <p className="hidden md:block absolute right-0 bottom-16 max-w-[170px] text-[11px] leading-relaxed text-[#F5F1EA]/70 font-light">
              Style is a way to say who you are without speaking.
            </p>
          </div>
        </div>

        {/* Glass Trust Bar */}
        <div className="relative z-10 max-w-6xl mx-auto w-full px-6">
          <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6 text-[#F5F1EA]">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 7h13v10H3zM16 10h4l1 3v4h-5" />
                  <circle cx="7" cy="17" r="2" />
                  <circle cx="18" cy="17" r="2" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide">Free Lilongwe Delivery</p>
                <p className="text-[11px] text-white/65">On Orders Above MWK 500,000</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide">100% Upfront In-App</p>
                <p className="text-[11px] text-white/65">PayChangu · Airtel · TNM · Bank</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide">Buy 1-of-1 or Shoot Rent</p>
                <p className="text-[11px] text-white/65">100% Upfront for Both</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M4 13a8 8 0 0 1 16 0" />
                  <rect x="2" y="13" width="4" height="6" rx="1" />
                  <rect x="18" y="13" width="4" height="6" rx="1" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide">Support / WhatsApp</p>
                <p className="text-[11px] text-white/65 font-semibold">0986 182 630</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="py-20 px-6 max-w-7xl mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="w-8 h-[1px] bg-[#B89F7D]" />
          <p className="text-[11px] tracking-[0.25em] uppercase text-[#5A4A3A] font-medium">
            Shop By Category
          </p>
          <span className="w-8 h-[1px] bg-[#B89F7D]" />
        </div>

        <h2 className="font-serif-luxury text-4xl md:text-5xl text-[#2B2118] font-semibold mb-3">
          Find Your Perfect Style
        </h2>
        <p className="text-sm text-[#7A6B5D] mb-12">
          Curated collections for every mood, moment and occasion.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group relative rounded-2xl overflow-hidden bg-[#F5F1EA] border border-[#EAE2D6] shadow-sm hover:shadow-md transition-all pt-4"
            >
              <div className="h-56 md:h-64 w-full flex items-end justify-center px-4 overflow-hidden">
                <img
                  src={cat.image}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = cat.fallback;
                    e.currentTarget.className =
                      "w-full h-full object-cover object-center rounded-t-xl group-hover:scale-105 transition-transform duration-700";
                  }}
                  alt={cat.title}
                  className="h-full w-auto max-w-full object-contain object-bottom group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="mx-3 mb-3 -mt-4 relative z-10 rounded-xl bg-white/85 backdrop-blur-md px-4 py-3 flex items-center justify-between border border-white/60 shadow-sm">
                <span className="font-serif-luxury text-lg md:text-xl text-[#2B2118] font-medium">
                  {cat.title}
                </span>
                <span className="text-[#2B2118] group-hover:translate-x-1 transition-transform">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* THE PLUG PROMO BANNER */}
      <section className="px-6 pb-16 max-w-7xl mx-auto">
        <div className="rounded-[28px] bg-[#241D18] text-[#F5F1EA] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#B7F000]/30">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B7F000]/20 border border-[#B7F000] text-[#B7F000] text-[10px] tracking-[0.22em] uppercase font-bold mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B7F000] animate-pulse" />
              Verified Buyer Community
            </span>
            <h3 className="font-serif-luxury text-3xl md:text-4xl font-semibold mb-2">
              Unlock <span className="text-[#B7F000]">THE PLUG</span>
            </h3>
            <p className="text-sm text-[#F5F1EA]/70 max-w-xl">
              Complete a purchase or paid video-shoot rental and join the private community to post your fits, follow buyers, like, and comment.
            </p>
          </div>
          <Link
            href="/plug"
            className="shrink-0 bg-[#B7F000] text-[#1A2400] px-8 py-4 text-xs tracking-[0.22em] uppercase font-bold hover:brightness-110 transition-all"
          >
            Enter The PLUG
          </Link>
        </div>
      </section>

      {/* MORE THAN FASHION */}
      <section className="px-6 pb-20 max-w-7xl mx-auto">
        <div className="rounded-[28px] bg-gradient-to-r from-[#3B3026] via-[#332921] to-[#261F19] text-[#F5F1EA] p-6 md:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center shadow-xl overflow-hidden">
          <div className="relative h-[300px] md:h-[380px] rounded-2xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80"
              alt="KAUNJIKA Collection Rack"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#261F19]/40 via-transparent to-transparent" />
          </div>

          <div className="text-center lg:text-left px-2 md:px-6">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-3">
              <span className="w-7 h-[1px] bg-[#C9B18C]" />
              <p className="text-[11px] tracking-[0.25em] uppercase text-[#C9B18C] font-medium">
                Welcome To
              </p>
            </div>

            <h2 className="font-serif-luxury text-3xl md:text-5xl font-semibold leading-tight mb-3">
              More Than Fashion
            </h2>
            <p className="text-sm text-[#F5F1EA]/75 mb-8">
              Discover quality. Experience elegance.
            </p>

            <div className="w-16 h-[1px] bg-white/20 mb-8 mx-auto lg:mx-0" />

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-white/25 bg-white/5 flex items-center justify-center mb-3 text-[#C9B18C]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
                    <path d="M2 9h20M9 3l3 18M15 3l-3 18" />
                  </svg>
                </div>
                <p className="text-xs font-semibold mb-1">Premium Quality</p>
                <p className="text-[10px] text-white/60">Curated 1-of-1 pieces</p>
                <span className="w-5 h-[1px] bg-white/30 mt-2" />
              </div>

              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-white/25 bg-white/5 flex items-center justify-center mb-3 text-[#C9B18C]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M12 4a2 2 0 1 1 2 2c0 1.2-2 2-2 2s-2-.8-2-2a2 2 0 0 1 2-2z" />
                    <path d="M12 8l-8 10h16L12 8z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold mb-1">Buy or Shoot Rental</p>
                <p className="text-[10px] text-white/60">100% upfront secured</p>
                <span className="w-5 h-[1px] bg-white/30 mt-2" />
              </div>

              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-white/25 bg-white/5 flex items-center justify-center mb-3 text-[#C9B18C]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M12 21s-7-4.5-9.5-8.5C.5 9 2.5 5 6.5 5c2.2 0 3.8 1.2 5.5 3.2C13.7 6.2 15.3 5 17.5 5 21.5 5 23.5 9 21.5 12.5 19 16.5 12 21 12 21z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold mb-1">Your Style, Our Promise</p>
                <p className="text-[10px] text-white/60">Made to make you shine</p>
                <span className="w-5 h-[1px] bg-white/30 mt-2" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GOOGLE REVIEWS SLIDER */}
      <ReviewsSlider />

      {/* FOOTER */}
      <footer className="bg-[#241D18] text-[#E8E0D5] rounded-t-[32px] px-6 md:px-14 pt-14 pb-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <span className="font-serif-luxury text-2xl tracking-wide text-white font-medium">
                KAUNJIKA
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-[#E8E0D5]/65 max-w-xs">
              Redefining elegance for the modern generation. Quality craftsmanship and timeless 1-of-1 second-hand fashion are at the heart of everything we do.
            </p>
            <p className="text-[11px] text-[#B7F000] font-semibold mt-3">
              Contact / WhatsApp: 0986 182 630
            </p>
          </div>

          <div>
            <h4 className="text-[11px] tracking-[0.2em] uppercase text-white font-semibold mb-4">
              Shop
            </h4>
            <ul className="space-y-2.5 text-xs text-[#E8E0D5]/70">
              <li><Link href="/shop?category=Men" className="hover:text-white">Men&apos;s Collection</Link></li>
              <li><Link href="/shop?category=Women" className="hover:text-white">Women&apos;s Collection</Link></li>
              <li><Link href="/shop" className="hover:text-white">New Arrivals</Link></li>
              <li><Link href="/plug" className="text-[#B7F000] font-semibold">The PLUG Community</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] tracking-[0.2em] uppercase text-white font-semibold mb-4">
              Help &amp; Orders
            </h4>
            <ul className="space-y-2.5 text-xs text-[#E8E0D5]/70">
              <li><Link href="/orders" className="hover:text-white">My Orders</Link></li>
              <li><Link href="/track" className="hover:text-white">Track Order</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-white">Shipping &amp; Delivery</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] tracking-[0.2em] uppercase text-white font-semibold mb-4">
              Legal &amp; Support
            </h4>
            <ul className="space-y-2.5 text-xs text-[#E8E0D5]/70">
              <li><Link href="/refund-policy" className="hover:text-white">Refund &amp; Rental Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-[0.18em] uppercase text-[#E8E0D5]/45">
          <span>© 2026 KAUNJIKA PLUG. All Rights Reserved.</span>
          <span>Support / WhatsApp: 0986 182 630</span>
        </div>
      </footer>
    </div>
  );
}