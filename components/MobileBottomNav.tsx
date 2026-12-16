"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const update = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("kaunjika_cart") || "[]");
        setCartCount(Array.isArray(cart) ? cart.length : 0);
      } catch {
        setCartCount(0);
      }
    };
    update();
    window.addEventListener("kaunjika-cart-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("kaunjika-cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, [pathname]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setLoggedIn(Boolean(data?.user));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setLoggedIn(Boolean(session?.user));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const items = [
    {
      label: "Home",
      href: "/",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V21h14V9.5" />
        </svg>
      ),
    },
    {
      label: "Shop",
      href: "/shop",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M4 7l8-4 8 4v10l-8 4-8-4V7z" />
          <path d="M4 7l8 4 8-4M12 21V11" />
        </svg>
      ),
    },
    {
      label: "PLUG",
      href: "/plug",
      highlight: true,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
    },
    {
      label: "Bag",
      href: "/cart",
      badge: cartCount,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M6 8h12l-1 12H7L6 8z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      ),
    },
    {
      label: loggedIn ? "Account" : "Sign In",
      href: loggedIn ? "/account" : "/login",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#241D18]/97 backdrop-blur-md border-t border-white/10 text-[#E8E0D5] flex items-stretch justify-around px-1">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.label}
            href={item.href}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 relative ${
              item.highlight
                ? "text-[#1A2400]"
                : active
                ? "text-[#B7F000]"
                : "text-[#E8E0D5]/70"
            }`}
          >
            {item.highlight ? (
              <span className="flex flex-col items-center justify-center bg-[#B7F000] text-[#1A2400] px-3 py-1 rounded-full">
                {item.icon}
                <span className="text-[8px] font-bold tracking-widest uppercase mt-0.5">
                  {item.label}
                </span>
              </span>
            ) : (
              <>
                <span className="relative">
                  {item.icon}
                  {item.badge ? (
                    <span className="absolute -top-1 -right-2 bg-[#B7F000] text-[#1A2400] text-[9px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span className="text-[9px] tracking-wider uppercase font-semibold">
                  {item.label}
                </span>
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );
}