"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
              whatsapp_phone: phone,
            },
          },
        });

        if (error) {
          setMessage(error.message);
          return;
        }

        if (data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: fullName,
            phone,
            whatsapp_phone: phone,
          });
        }

        if (data.session) {
          await supabase.rpc("claim_my_guest_orders");
          if (phone) {
            try {
              localStorage.setItem("kaunjika_last_phone", phone);
            } catch {}
          }
          router.push("/account");
        } else {
          setMessage(
            "Account created! Check your email to confirm, then sign in — your orders will link automatically."
          );
          setMode("login");
        }
        return;
      }

      // LOGIN
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      // Claim guest orders by email/phone
      await supabase.rpc("claim_my_guest_orders");

      // If user entered phone, update profile + claim orders by phone
      if (phone) {
        const { data: authData } = await supabase.auth.getUser();
        const uid = authData?.user?.id;
        if (uid) {
          await supabase.from("profiles").upsert({
            id: uid,
            phone,
            whatsapp_phone: phone,
          });
          await supabase.rpc("claim_my_guest_orders");
        }
        try {
          localStorage.setItem("kaunjika_last_phone", phone);
        } catch {}
      }

      router.push("/account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          KAUNJIKA ACCOUNT
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          {mode === "login" ? "Welcome Back" : "Create Your Account"}
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          Track orders, unlock The PLUG, and save your WhatsApp for updates.
        </p>
      </section>

      <section className="max-w-md mx-auto px-6 py-12">
        <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6 md:p-8 shadow-sm">
          <div className="grid grid-cols-2 gap-2 mb-6">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest ${
                mode === "login"
                  ? "bg-[#2B2118] text-[#F5F1EA]"
                  : "bg-[#FAF7F2] text-[#5A4A3A] border border-[#EAE2D6]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest ${
                mode === "signup"
                  ? "bg-[#2B2118] text-[#F5F1EA]"
                  : "bg-[#FAF7F2] text-[#5A4A3A] border border-[#EAE2D6]"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Chikondi Mwale"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0986 182 630"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>
              </>
            )}

            {mode === "login" && (
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                  Phone / WhatsApp Number (optional — links guest orders)
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0986 182 630"
                  className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
              />
            </div>

            {message && (
              <p className="text-xs text-red-600 font-semibold bg-red-50 border border-red-200 rounded-xl p-3">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#B7F000] text-[#1A2400] py-4 rounded-xl text-xs tracking-[0.2em] uppercase font-bold hover:brightness-105 transition-all disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          <p className="text-[11px] text-center text-[#7A6B5D] mt-5">
            By creating an account you agree to our{" "}
            <Link href="/refund-policy" className="underline font-semibold">
              Refund &amp; Rental Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}