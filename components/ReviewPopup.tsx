"use client";

import { useEffect, useState } from "react";

export default function ReviewPopup() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (!localStorage.getItem("kaunjika_review_popup_shown")) {
          setOpen(true);
          localStorage.setItem("kaunjika_review_popup_shown", "true");
        }
      } catch {
        setOpen(true);
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  const googleUrl =
    process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ||
    "https://www.google.com/maps/search/?api=1&query=KAUNJIKA+PLUG+Malawi";

  const submitReview = () => {
    try {
      const existing = JSON.parse(localStorage.getItem("kaunjika_reviews") || "[]");
      existing.unshift({
        rating,
        text,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("kaunjika_reviews", JSON.stringify(existing));
    } catch {}
    window.open(googleUrl, "_blank");
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF7F2] rounded-3xl border border-[#EAE2D6] p-6 md:p-8 shadow-2xl relative">
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-5 text-xs uppercase tracking-widest text-[#7A6B5D] hover:text-[#2B2118]"
        >
          Close
        </button>

        <p className="text-[10px] tracking-[0.3em] uppercase text-[#8C6D46] mb-2">
          KAUNJIKA PLUG
        </p>
        <h2 className="font-serif-luxury text-3xl text-[#2B2118] font-semibold mb-2">
          How was your experience?
        </h2>
        <p className="text-xs text-[#7A6B5D] mb-5">
          Your payment is confirmed. Rate us and help other buyers discover KAUNJIKA.
        </p>

        <div className="flex items-center gap-1.5 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-3xl transition-transform hover:scale-110 ${
                star <= rating ? "text-[#D4AF37]" : "text-[#D8CEBE]"
              }`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Tell us about the piece, delivery, or service..."
          className="w-full border border-[#EAE2D6] bg-white rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#2B2118] mb-4"
        />

        <button
          onClick={submitReview}
          className="w-full bg-[#B7F000] text-[#1A2400] py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] hover:brightness-105 transition-all"
        >
          Leave a Google Review
        </button>
        <button
          onClick={() => setOpen(false)}
          className="w-full mt-2 py-2 text-[11px] uppercase tracking-widest text-[#7A6B5D]"
        >
          Maybe Later
        </button>
      </div>
    </div>
  );
}