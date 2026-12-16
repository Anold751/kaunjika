"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "New Arrivals", href: "/shop?category=Women" },
  { label: "Collections", href: "/shop?category=Men" },
];

export default function Navbar() {
  const supabase = useMemo(() => createClient(), []);
  const pathname = usePathname();
  const router = useRouter();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const updateCart = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("kaunjika_cart") || "[]");
        setCartCount(Array.isArray(cart) ? cart.length : 0);
      } catch {
        setCartCount(0);
      }
    };
    updateCart();
    window.addEventListener("kaunjika-cart-updated", updateCart);
    window.addEventListener("storage", updateCart);
    return () => {
      window.removeEventListener("kaunjika-cart-updated", updateCart);
      window.removeEventListener("storage", updateCart);
    };
  }, [pathname]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (mounted) setUserId(data?.user?.id || null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id || null);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/shop") return pathname === "/shop";
    return false;
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || pathname !== "/"
          ? "bg-[#2D2520]/95 backdrop-blur-md py-4 border-b border-white/10"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10 flex items-center justify-between text-[#F5F1EA]">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9B18C" strokeWidth="1.5">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
          </svg>
          <span className="font-serif-luxury text-xl md:text-2xl tracking-wide font-medium">
            KAUNJIKA
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7 text-[11px] tracking-[0.2em] uppercase font-medium text-[#F5F1EA]/85">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className="relative py-1.5 group transition-colors hover:text-white"
              >
                <span className={active ? "text-white" : ""}>{item.label}</span>
                <span
                  className={`absolute left-0 bottom-0 h-[2px] bg-[#B7F000] rounded-full transition-all duration-300 ease-out shadow-[0_0_8px_#B7F000] ${
                    active
                      ? "w-full opacity-100"
                      : "w-0 opacity-0 group-hover:w-1/2 group-hover:opacity-80"
                  }`}
                />
              </Link>
            );
          })}

          <Link
            href="/plug"
            className="relative px-4 py-2 rounded-full bg-[#B7F000] text-[#1A2400] font-bold tracking-[0.18em] uppercase text-[10px] hover:brightness-110 transition-all flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#1A2400] animate-pulse" />
            THE PLUG
          </Link>
        </nav>

        {/* Right Icons */}
        <div className="flex items-center gap-4 md:gap-5">
          {/* Search */}
          <button
            onClick={() => {
              setSearchOpen(!searchOpen);
              setMobileOpen(false);
            }}
            aria-label="Search products"
            className="hover:text-[#B7F000] transition-colors p-1"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>

          {/* Account */}
          <Link
            href={userId ? "/account" : "/login"}
            aria-label="Account"
            className="hover:text-[#B7F000] transition-colors p-1"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
          </Link>

          {/* PLUG mobile badge */}
          <Link href="/plug" aria-label="The Plug" className="lg:hidden hover:text-[#B7F000]">
            <span className="text-[10px] font-bold bg-[#B7F000] text-[#1A2400] px-2.5 py-1 rounded-full uppercase tracking-wider">
              PLUG
            </span>
          </Link>

          {/* Cart */}
          <Link href="/cart" aria-label="Bag" className="relative hover:text-[#B7F000]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6 8h12l-1 12H7L6 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#B7F000] text-[#1A2400] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Burger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            className="lg:hidden hover:text-[#B7F000]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {searchOpen && (
        <div className="max-w-7xl mx-auto px-5 md:px-10 pt-3 pb-1">
          <form
            onSubmit={submitSearch}
            className="flex items-center gap-3 bg-[#1E1814] border border-[#B7F000]/60 rounded-2xl px-4 py-3 text-[#F5F1EA]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B7F000" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search coat, blazer, sneakers, bag..."
              className="flex-1 bg-transparent outline-none text-sm text-white placeholder-white/40"
            />
            <button
              type="submit"
              className="bg-[#B7F000] text-[#1A2400] px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-white/50 hover:text-white text-xs px-1"
            >
              ✕
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#2D2520]/98 border-t border-white/10 px-6 py-6 space-y-4 text-[#F5F1EA] text-xs tracking-[0.2em] uppercase">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-2 relative ${
                  active ? "text-[#B7F000] font-bold" : ""
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 bottom-0 w-12 h-[2px] bg-[#B7F000] rounded-full" />
                )}
              </Link>
            );
          })}
          <Link
            href={userId ? "/account" : "/login"}
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#B7F000] font-bold"
          >
            {userId ? "My Account" : "Sign In / Sign Up"}
          </Link>
          <Link
            href="/plug"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-2 bg-[#B7F000] text-[#1A2400] font-bold px-5 py-3 rounded-full mt-2"
          >
            <span className="w-2 h-2 rounded-full bg-[#1A2400]" />
            Enter The PLUG
          </Link>
        </div>
      )}
    </header>
  );
}