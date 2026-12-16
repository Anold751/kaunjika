"use client";

import { useEffect, useState } from "react";
import { onToast, ToastPayload } from "@/lib/toast";

export default function Toaster() {
  const [items, setItems] = useState<ToastPayload[]>([]);

  useEffect(() => {
    const unsub = onToast((payload) => {
      setItems((prev) => [...prev.slice(-3), payload]);
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== payload.id));
      }, 3500);
    });
    return unsub;
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed z-[300] bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 flex flex-col gap-2 w-[92vw] max-w-sm pointer-events-none">
      {items.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-2xl px-4 py-3 text-xs font-semibold tracking-wide shadow-2xl border backdrop-blur-md flex items-center gap-2.5 animate-toast-in ${
            t.type === "success"
              ? "bg-[#B7F000] text-[#1A2400] border-[#1A2400]/15"
              : t.type === "error"
              ? "bg-[#8B2E2E] text-[#F5F1EA] border-white/20"
              : "bg-[#2B2118] text-[#F5F1EA] border-white/15"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              t.type === "success" ? "bg-[#1A2400]" : "bg-[#B7F000]"
            }`}
          />
          <span className="flex-1">{t.message}</span>
        </div>
      ))}
    </div>
  );
}