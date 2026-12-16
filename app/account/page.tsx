"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export default function AccountPage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [myOrders, setMyOrders] = useState<any[]>([]);

  async function loadOrders(uid: string, profilePhone?: string) {
    try {
      if (profilePhone) {
        await supabase.rpc("claim_my_guest_orders");
      }

      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (profilePhone) {
        query = query.or(`user_id.eq.${uid},phone.eq.${profilePhone},whatsapp_phone.eq.${profilePhone}`);
      } else {
        query = query.eq("user_id", uid);
      }

      const { data } = await query;
      setMyOrders(data || []);
    } catch {
      setMyOrders([]);
    }
  }

  useEffect(() => {
    async function load() {
      const { data: authData } = await supabase.auth.getUser();
      const u = authData?.user || null;
      setUser(u);

      if (!u) {
        setLoading(false);
        return;
      }

      try {
        await supabase.rpc("claim_my_guest_orders");
      } catch {}

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", u.id)
        .maybeSingle();

      const p = profile?.phone || "";
      const wa = profile?.whatsapp_phone || p;

      setFullName(profile?.full_name || u.user_metadata?.full_name || "");
      setPhone(p);
      setWhatsappPhone(wa);

      await loadOrders(u.id, p);
      setLoading(false);
    }
    load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName,
      phone,
      whatsapp_phone: whatsappPhone || phone,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setMessage(error.message);
    } else {
      try {
        if (phone) localStorage.setItem("kaunjika_last_phone", phone);
      } catch {}

      await supabase.rpc("claim_my_guest_orders");
      await loadOrders(user.id, phone);
      setMessage("Profile saved and guest orders linked.");
    }
    setSaving(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
        <Navbar />
        <div className="pt-40 text-center text-sm text-[#7A6B5D]">
          Loading account...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
        <Navbar />
        <div className="pt-36 pb-20 max-w-md mx-auto px-6 text-center">
          <h1 className="font-serif-luxury text-4xl mb-3">Not Signed In</h1>
          <p className="text-sm text-[#7A6B5D] mb-8">
            Sign in to see your profile, order history, and The PLUG access.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#B7F000] text-[#1A2400] px-8 py-4 rounded-xl text-xs font-bold uppercase tracking-widest"
          >
            Sign In / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          MY KAUNJIKA
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          Account
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          Signed in as {user.email}
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12 space-y-6">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6">
          <h2 className="font-serif-luxury text-2xl mb-4">Profile Details</h2>

          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                Full Name
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                Phone Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0986 182 630"
                className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                WhatsApp Number (for updates)
              </label>
              <input
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm"
              />
            </div>

            {message && (
              <p className="text-xs text-[#2E7D32] font-semibold">{message}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="bg-[#2B2118] text-[#F5F1EA] px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5 text-center">
            <p className="text-2xl font-serif-luxury">{myOrders.length}</p>
            <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] mt-1">
              My Orders
            </p>
          </div>

          <Link
            href="/track"
            className="bg-white border border-[#EAE2D6] rounded-2xl p-5 text-center hover:border-[#2B2118]"
          >
            <p className="text-sm font-bold">Track Order</p>
            <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] mt-1">
              Order Status
            </p>
          </Link>

          <Link
            href="/plug"
            className="bg-[#B7F000] text-[#1A2400] rounded-2xl p-5 text-center hover:brightness-105"
          >
            <p className="text-sm font-bold">The PLUG</p>
            <p className="text-[10px] uppercase tracking-widest mt-1">
              Buyer Community
            </p>
          </Link>
        </div>

        {/* Orders list */}
        <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif-luxury text-2xl">My Orders</h2>
            <Link href="/orders" className="text-[11px] uppercase tracking-widest underline">
              Open full history
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <p className="text-sm text-[#7A6B5D]">
              No orders yet. Your purchases will appear here automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {myOrders.map((o) => (
                <div
                  key={o.id}
                  className="border border-[#EAE2D6] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm">{o.payment_ref}</p>
                    <p className="text-[11px] text-[#7A6B5D]">
                      {new Date(o.created_at).toLocaleString()}
                    </p>
                    <p className="text-xs text-[#5A4A3A] mt-1">
                      {(o.items || []).map((i: any) => i.name).join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      MWK {Number(o.total_amount).toLocaleString()}
                    </p>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#B7F000]/30 text-[#2E5B00]">
                      {o.status}
                    </span>
                    <div className="mt-1">
                      <Link
                        href={`/track?q=${encodeURIComponent(o.payment_ref)}`}
                        className="text-[11px] underline font-semibold"
                      >
                        Track Order
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={logout}
          className="w-full border border-red-300 text-red-700 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-50"
        >
          Sign Out
        </button>
      </section>
    </div>
  );
}