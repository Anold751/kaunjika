"use client";

const reviews = [
  {
    name: "Chikondi M.",
    text: "The wool coat is unreal. True 1-of-1 quality and fast delivery in Lilongwe.",
    rating: 5,
  },
  {
    name: "Tadala K.",
    text: "Bought a vintage blazer and rented a piece for my video shoot. 100% smooth.",
    rating: 5,
  },
  {
    name: "Thoko B.",
    text: "KAUNJIKA PLUG feels like a luxury boutique. The PLUG community is 🔥",
    rating: 5,
  },
  {
    name: "Mphatso L.",
    text: "Paid upfront via Airtel Money, got WhatsApp updates and tracked my parcel easily.",
    rating: 5,
  },
  {
    name: "Yamikani P.",
    text: "Clean pieces, honest condition notes and elegant packaging.",
    rating: 5,
  },
  {
    name: "Grace N.",
    text: "Finally a Malawian brand that feels international. Love my 1-of-1 piece.",
    rating: 5,
  },
];

export default function ReviewsSlider() {
  return (
    <section className="py-16 bg-[#FAF7F2] overflow-hidden border-t border-[#EAE2D6]">
      <div className="max-w-7xl mx-auto px-6 text-center mb-10">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="w-8 h-[1px] bg-[#B89F7D]" />
          <p className="text-[11px] tracking-[0.25em] uppercase text-[#5A4A3A] font-medium">
            Google Reviews
          </p>
          <span className="w-8 h-[1px] bg-[#B89F7D]" />
        </div>

        <h2 className="font-serif-luxury text-3xl md:text-5xl text-[#2B2118] font-semibold mb-2">
          Loved by the Culture
        </h2>

        <p className="text-sm text-[#7A6B5D]">
          ⭐ 4.9 / 5 from verified KAUNJIKA buyers
        </p>
      </div>

      <div className="review-marquee overflow-hidden">
        <div
          className="review-track flex w-max"
          style={{ animation: "reviewScroll 38s linear infinite" }}
        >
          {[0, 1].map((group) => (
            <div key={group} className="flex">
              {reviews.map((r, i) => (
                <div
                  key={`${group}-${i}`}
                  className="w-[300px] md:w-[360px] mx-3 bg-white rounded-2xl border border-[#EAE2D6] p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-full bg-[#2B2118] text-[#F5F1EA] flex items-center justify-center text-xs font-bold">
                        {r.name.slice(0, 1)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2B2118]">{r.name}</p>
                        <p className="text-[10px] text-[#7A6B5D] uppercase tracking-wider">
                          Google Review
                        </p>
                      </div>
                    </div>

                    <span className="text-[#D4AF37] text-sm tracking-widest">
                      ★★★★★
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#5A4A3A]">
                    “{r.text}”
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes reviewScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .review-marquee:hover .review-track {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}