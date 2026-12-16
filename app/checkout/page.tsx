"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ReviewPopup from "@/components/ReviewPopup";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  orderType?: "purchase" | "shoot_rental";
  image: string;
  size: string;
  color?: string;
  quantity: number;
}

interface AppliedPromo {
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  discount_amount: number;
}

const MALAWI_DISTRICTS = [
  "Lilongwe",
  "Blantyre",
  "Mzuzu (Mzimba)",
  "Zomba",
  "Kasungu",
  "Mangochi",
  "Karonga",
  "Salima",
  "Dedza",
  "Nkhotakota",
  "Mulanje",
  "Thyolo",
  "Other District",
];

export default function CheckoutPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [altPhone, setAltPhone] = useState("");
  const [district, setDistrict] = useState("Lilongwe");
  const [area, setArea] = useState("");
  const [landmark, setLandmark] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [mapPinUrl, setMapPinUrl] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locating, setLocating] = useState(false);

  const [shootDate, setShootDate] = useState("");
  const [shootTime, setShootTime] = useState("");
  const [agreeUpfrontPolicy, setAgreeUpfrontPolicy] = useState(false);

  const [payment, setPayment] = useState("PayChangu (Card / Airtel / TNM)");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [orderRef, setOrderRef] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [userId, setUserId] = useState<string | null>(null);

  // Promo
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);

  // Post-payment account creation
  const [createPassword, setCreatePassword] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);

  const paychanguReady = process.env.NEXT_PUBLIC_PAYCHANGU_READY === "true";

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("kaunjika_cart") || "[]");
      if (Array.isArray(stored)) setItems(stored);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    if (sameWhatsapp) setWhatsappPhone(phone);
  }, [phone, sameWhatsapp]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data?.user || null;
      setUserId(u?.id || null);
      if (!u) return;

      if (u.email) setEmail((prev) => prev || u.email || "");
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", u.id)
        .maybeSingle();

      if (profile) {
        if (profile.full_name)
          setName((prev) => prev || profile.full_name || "");
        if (profile.phone) setPhone((prev) => prev || profile.phone || "");
        if (profile.whatsapp_phone)
          setWhatsappPhone((prev) => prev || profile.whatsapp_phone || "");
      }
    });
  }, []);

  const subtotal = items.reduce((sum, item) => sum + Number(item.price), 0);
  const hasRental = items.some((item) => item.orderType === "shoot_rental");

  const discount = appliedPromo
    ? Math.min(appliedPromo.discount_amount, subtotal)
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const isLilongwe = district.trim().toLowerCase() === "lilongwe";
  const isFreeLilongweDelivery = isLilongwe && discountedSubtotal >= 500000;

  const deliveryFee =
    subtotal === 0
      ? 0
      : isFreeLilongweDelivery
      ? 0
      : isLilongwe
      ? 15000
      : 25000;

  const total = discountedSubtotal + deliveryFee;

  // Re-validate promo if subtotal changes drastically
  useEffect(() => {
    if (appliedPromo && subtotal > 0) {
      if (appliedPromo.discount_amount > subtotal) {
        setAppliedPromo({
          ...appliedPromo,
          discount_amount: subtotal,
        });
      }
    }
  }, [subtotal, appliedPromo]);

  const applyPromo = async () => {
    setPromoError("");
    if (!promoInput.trim()) {
      setPromoError("Enter a promo code first.");
      return;
    }
    if (subtotal <= 0) {
      setPromoError("Add items to your bag first.");
      return;
    }

    setApplyingPromo(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("validate_promo", {
        p_code: promoInput.trim(),
        p_subtotal: subtotal,
      });

      if (error) {
        setPromoError(error.message);
        return;
      }

      const result: any = data;
      if (!result?.valid) {
        setPromoError(result?.reason || "Invalid promo code.");
        setAppliedPromo(null);
        return;
      }

      const promo: AppliedPromo = {
        code: result.code,
        discount_type: result.discount_type,
        discount_value: Number(result.discount_value),
        discount_amount: Number(result.discount_amount),
      };
      setAppliedPromo(promo);
      setPromoError("");
      toast(`Promo ${promo.code} applied — saved MWK ${promo.discount_amount.toLocaleString()}`, "success");
    } catch (err: any) {
      setPromoError(err?.message || "Could not validate promo.");
    } finally {
      setApplyingPromo(false);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError("");
  };

  const handlePinLocation = () => {
    if (!navigator.geolocation) {
      toast("Geolocation is not supported by this browser.", "error");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        setMapPinUrl(`https://maps.google.com/?q=${lat},${lng}`);
        setLocating(false);
        toast("Location pinned.", "success");
      },
      () => {
        toast(
          "Could not get your location. Allow access or paste a Maps pin link.",
          "error"
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (items.length === 0) return;

    if (!agreeUpfrontPolicy) {
      toast(
        "You must agree to the 100% upfront in-app payment policy before confirming.",
        "error"
      );
      return;
    }

    if (hasRental && !shootDate) {
      toast("Please choose your video shoot date.", "error");
      return;
    }

    setSubmitting(true);
    const ref = `KJ-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);

    const fullAddress = `${area}, ${
      landmark ? landmark + ", " : ""
    }${district}, Malawi`;
    const waNumber = sameWhatsapp ? phone : whatsappPhone;

    const orderPayload = {
      payment_ref: ref,
      user_id: userId,
      customer_name: name,
      email,
      phone,
      whatsapp_phone: waNumber,
      alt_phone: altPhone,
      district,
      area,
      landmark,
      address: fullAddress,
      delivery_notes: deliveryNotes,
      map_pin_url: mapPinUrl,
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      payment_method: payment,
      payment_status: paychanguReady ? "pending" : "paid_100_percent_upfront",
      status: paychanguReady ? "pending" : "paid",
      items,
      subtotal,
      delivery_fee: deliveryFee,
      total_amount: total,
      promo_code: appliedPromo?.code || null,
      discount_amount: discount,
      has_shoot_rental: hasRental,
      shoot_date: hasRental ? shootDate : null,
      shoot_time: hasRental ? shootTime : null,
    };

    try {
      const supabase = createClient();
      try {
        await supabase.from("orders").insert([orderPayload]);
      } catch {}

      try {
        localStorage.setItem("kaunjika_last_phone", phone);
        localStorage.setItem("kaunjika_last_email", email);
        localStorage.setItem("kaunjika_last_name", name);
        const history = JSON.parse(
          localStorage.getItem("kaunjika_orders") || "[]"
        );
        history.unshift({
          ref,
          name,
          email,
          phone,
          whatsappPhone: waNumber,
          address: fullAddress,
          mapPinUrl,
          subtotal,
          discount,
          promoCode: appliedPromo?.code || null,
          deliveryFee,
          total,
          items,
          status: paychanguReady ? "Pending Payment" : "Paid 100% Upfront",
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem("kaunjika_orders", JSON.stringify(history));
      } catch {}

      if (paychanguReady) {
        const res = await fetch("/api/paychangu/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: total,
            email,
            firstname: name.split(" ")[0] || "Client",
            lastname: name.split(" ").slice(1).join(" ") || "KAUNJIKA",
            tx_ref: ref,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.checkout_url) {
          setErrorMsg(
            data.error || "Could not start PayChangu checkout. Try again."
          );
          setSubmitting(false);
          return;
        }
        window.location.href = data.checkout_url;
        return;
      }

      // DEMO MODE: fulfill order (marks SOLD + notifications + promo usage)
      try {
        await fetch("/api/orders/fulfill", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payment_ref: ref }),
        });
      } catch {
        try {
          await fetch("/api/notify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              order: { ...orderPayload, status: "paid" },
              event: "paid",
            }),
          });
        } catch {}
      }

      localStorage.setItem("kaunjika_plug_unlocked", "true");
      localStorage.removeItem("kaunjika_cart");
      window.dispatchEvent(new Event("kaunjika-cart-updated"));
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  // Create account AFTER payment (guest flow)
  const createAccountAfterPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountMsg("");

    if (createPassword.length < 6) {
      setAccountMsg("Password must be at least 6 characters.");
      return;
    }

    setCreatingAccount(true);
    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password: createPassword,
        options: {
          data: {
            full_name: name,
            phone,
            whatsapp_phone: sameWhatsapp ? phone : whatsappPhone,
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes("already")) {
          setAccountMsg(
            "This email already has an account. Please sign in — your order will link automatically."
          );
        } else {
          setAccountMsg(error.message);
        }
        return;
      }

      if (data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: name,
          phone,
          whatsapp_phone: sameWhatsapp ? phone : whatsappPhone,
        });
      }

      if (data.session) {
        await supabase.rpc("claim_my_guest_orders");
        router.push("/account");
      } else {
        setAccountCreated(true);
        setAccountMsg(
          "Account created! Check your email to confirm, then sign in — your orders will link automatically."
        );
      }
    } catch (err: any) {
      setAccountMsg(err?.message || "Could not create account.");
    } finally {
      setCreatingAccount(false);
    }
  };

  // ================= SUCCESS SCREEN =================
  if (done) {
    return (
      <div className="min-h-screen bg-[#241D18] text-[#F5F1EA]">
        <Navbar />
        <ReviewPopup />

        <div className="max-w-xl mx-auto px-6 pt-32 pb-20 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B7F000] text-[#1A2400] text-[10px] tracking-[0.2em] uppercase font-bold mb-6">
            100% Paid Upfront · Confirmed
          </span>

          <h1 className="font-serif-luxury text-4xl font-semibold mb-3">
            {hasRental ? "Shoot Rental Confirmed" : "Order Confirmed"}
          </h1>

          <p className="text-sm text-[#F5F1EA]/70 mb-1">
            Order Reference: <strong className="text-white">{orderRef}</strong>
          </p>
          <p className="text-sm text-[#F5F1EA]/70 mb-6">
            {hasRental
              ? "Your 100% paid shoot rental is confirmed."
              : "Your 1-of-1 piece is now marked SOLD."}
            <br />
            Receipt: {email || "—"} · WhatsApp updates:{" "}
            {sameWhatsapp ? phone : whatsappPhone}
            <br />
            Support / WhatsApp:{" "}
            <strong className="text-white">0986 182 630</strong>
          </p>

          {!userId ? (
            <div className="bg-[#F5F1EA] text-[#2B2118] rounded-3xl p-6 md:p-8 text-left mb-8">
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#8C6D46] mb-1">
                Manage your orders &amp; unlock The PLUG
              </p>
              <h2 className="font-serif-luxury text-2xl md:text-3xl font-semibold mb-2">
                Create your KAUNJIKA account
              </h2>
              <p className="text-xs text-[#7A6B5D] mb-5">
                Use the same email you paid with. Your order and future
                purchases will be linked automatically.
              </p>

              {accountCreated ? (
                <div className="bg-[#B7F000]/20 border border-[#B7F000] rounded-2xl p-4 text-sm text-[#1A2400] font-semibold">
                  {accountMsg}
                </div>
              ) : (
                <form
                  onSubmit={createAccountAfterPayment}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                      Email
                    </label>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      type="email"
                      className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-1.5">
                      Create Password (min 6 chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={createPassword}
                      onChange={(e) => setCreatePassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                    />
                  </div>

                  {accountMsg && (
                    <p className="text-xs text-red-600 font-semibold">
                      {accountMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={creatingAccount}
                    className="w-full bg-[#2B2118] text-[#F5F1EA] py-4 rounded-xl text-xs tracking-[0.2em] uppercase font-bold hover:bg-[#4A3E33] transition-all disabled:opacity-50"
                  >
                    {creatingAccount
                      ? "Creating account..."
                      : "Create Account & Manage Orders"}
                  </button>
                </form>
              )}

              <div className="mt-4 pt-4 border-t border-[#EAE2D6] flex flex-wrap gap-3 justify-center text-[11px] uppercase tracking-widest">
                <Link
                  href="/login"
                  className="underline font-semibold text-[#2B2118]"
                >
                  Already have an account? Sign in
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-[#B7F000]/20 border border-[#B7F000] rounded-2xl p-4 text-sm text-[#F5F1EA] mb-8">
              Order linked to your KAUNJIKA account.
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/plug"
              className="bg-[#B7F000] text-[#1A2400] px-8 py-4 text-xs tracking-[0.2em] uppercase font-bold"
            >
              Enter The PLUG
            </Link>
            <Link
              href={`/track?q=${encodeURIComponent(orderRef)}`}
              className="border border-white/25 px-8 py-4 text-xs tracking-[0.2em] uppercase"
            >
              Track Order
            </Link>
            {!userId && (
              <button
                type="button"
                onClick={() => router.push("/")}
                className="border border-white/25 px-8 py-4 text-xs tracking-[0.2em] uppercase text-[#F5F1EA]/80"
              >
                Continue as Guest
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= CHECKOUT FORM =================
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-[#C9B18C] mb-2">
          SECURE CHECKOUT · MALAWI
        </p>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold">
          100% Upfront Payment
        </h1>
        <p className="text-xs text-[#F5F1EA]/70 mt-2">
          No account needed to pay — create one after checkout to manage orders
          &amp; The PLUG.
        </p>
        <p className="text-xs text-[#F5F1EA]/70 mt-1">
          Free delivery in Lilongwe for orders above MWK 500,000 · Support: 0986
          182 630
        </p>
        {!paychanguReady && (
          <p className="text-[11px] text-[#B7F000] mt-2">
            PayChangu is under review — running in 100% upfront demo mode until
            approved.
          </p>
        )}
      </section>

      <section className="max-w-5xl mx-auto px-6 py-12">
        {items.length === 0 ? (
          <div className="text-center bg-white rounded-2xl border border-[#EAE2D6] p-10">
            <p className="text-sm text-[#7A6B5D] mb-4">Your bag is empty.</p>
            <Link
              href="/shop"
              className="inline-block bg-[#2B2118] text-[#F5F1EA] px-6 py-3 text-xs uppercase tracking-widest"
            >
              Back to Shop
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE2D6] p-6 space-y-5">
              <h2 className="font-serif-luxury text-2xl">
                Delivery Details &amp; Map Pin 📍
              </h2>

              {!userId && (
                <div className="bg-[#FAF7F2] border border-[#EAE2D6] rounded-xl p-3 text-xs text-[#5A4A3A]">
                  Checking out as guest. You can create an account right after
                  payment to manage this order.
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    Full Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Chikondi Mwale"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    Email (for receipt &amp; account) *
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    Phone Number (Airtel / TNM) *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0986 182 630"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    WhatsApp Number (for updates)
                  </label>
                  <label className="flex items-center gap-2 text-xs mb-2">
                    <input
                      type="checkbox"
                      checked={sameWhatsapp}
                      onChange={(e) => setSameWhatsapp(e.target.checked)}
                    />
                    Same as phone number
                  </label>
                  <input
                    disabled={sameWhatsapp}
                    value={sameWhatsapp ? phone : whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="WhatsApp number"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118] disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    Alternative Phone (Optional)
                  </label>
                  <input
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value)}
                    placeholder="Optional backup number"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    District / City *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118] bg-white"
                  >
                    {MALAWI_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    Area / Neighborhood *
                  </label>
                  <input
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Area 47, Sector 3"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                    Landmark / House Details *
                  </label>
                  <input
                    required
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Total Filling Station, Red Gate"
                    className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                  />
                </div>
              </div>

              {/* Map Pin */}
              <div className="rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#2B2118]">
                      Google Map Pin 📍
                    </p>
                    <p className="text-[11px] text-[#7A6B5D]">
                      Pin your exact location so the courier finds you fast.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePinLocation}
                    disabled={locating}
                    className="bg-[#B7F000] text-[#1A2400] px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest hover:brightness-105"
                  >
                    {locating ? "Locating..." : "📍 Pin My Current Location"}
                  </button>
                </div>

                <input
                  type="url"
                  value={mapPinUrl}
                  onChange={(e) => setMapPinUrl(e.target.value)}
                  placeholder="Or paste Google Maps pin link: https://maps.google.com/?q=..."
                  className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />

                {coords && (
                  <div className="flex items-center justify-between bg-white rounded-xl border border-[#B7F000] px-4 py-3 text-xs">
                    <span className="text-[#2E5B00] font-semibold">
                      📍 GPS Pinned: {coords.lat.toFixed(5)},{" "}
                      {coords.lng.toFixed(5)}
                    </span>
                    <a
                      href={mapPinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold text-[#2B2118]"
                    >
                      Open Map
                    </a>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                  Delivery Instructions / Best Time to Call
                </label>
                <textarea
                  rows={2}
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Call before delivery, available after 2PM..."
                  className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              {hasRental && (
                <div className="rounded-2xl border-2 border-[#B7F000] bg-[#B7F000]/15 p-5 space-y-4">
                  <h3 className="font-bold text-sm uppercase tracking-widest text-[#1A2400]">
                    🎥 Video Shoot / Borrow Booking (100% Paid Upfront)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-widest text-[#2B2118] mb-2">
                        Shoot Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={shootDate}
                        onChange={(e) => setShootDate(e.target.value)}
                        className="w-full border border-[#D8CEBE] bg-white rounded-xl px-4 py-3 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-widest text-[#2B2118] mb-2">
                        Collection Time *
                      </label>
                      <input
                        type="time"
                        value={shootTime}
                        onChange={(e) => setShootTime(e.target.value)}
                        className="w-full border border-[#D8CEBE] bg-white rounded-xl px-4 py-3 text-sm outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-[#2B2118]/20 bg-[#FAF7F2] p-4">
                <label className="flex items-start gap-3 text-xs text-[#2B2118] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={agreeUpfrontPolicy}
                    onChange={(e) => setAgreeUpfrontPolicy(e.target.checked)}
                    className="mt-1 accent-[#2B2118]"
                  />
                  <span>
                    I understand and agree that{" "}
                    <strong>100% payment is required upfront in-app</strong> for
                    buying a 1-of-1 piece and for video shoot rental. No cash on
                    delivery.
                    {hasRental && (
                      <>
                        {" "}
                        I also agree to return the rented item in the same
                        condition and accept liability for damage, loss, or late
                        return.
                      </>
                    )}
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] mb-2">
                  Payment Method (100% In-App Upfront)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "PayChangu (Card / Airtel / TNM)",
                    "Airtel Money",
                    "TNM Mpamba",
                    "Bank Transfer",
                  ].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setPayment(m)}
                      className={`px-4 py-3 rounded-xl border text-xs uppercase tracking-wider font-medium ${
                        payment === m
                          ? "bg-[#2B2118] text-[#F5F1EA] border-[#2B2118]"
                          : "bg-white text-[#2B2118] border-[#EAE2D6]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#7A6B5D] mt-2">
                  Support / WhatsApp: <strong>0986 182 630</strong>
                </p>
              </div>
            </div>

            {/* SUMMARY */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-[#EAE2D6] p-6 sticky top-28">
                <h2 className="font-serif-luxury text-2xl mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between text-xs gap-2"
                    >
                      <span className="text-[#5A4A3A]">
                        {item.orderType === "shoot_rental" ? "🎥 " : ""}
                        {item.name} {item.size ? `(${item.size})` : ""}
                      </span>
                      <span className="font-semibold whitespace-nowrap">
                        MWK {Number(item.price).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* PROMO CODE */}
                <div className="border-t border-[#EAE2D6] pt-4 mb-4">
                  <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] font-semibold mb-1.5">
                    Promo Code
                  </label>

                  {appliedPromo ? (
                    <div className="flex items-center justify-between bg-[#B7F000]/20 border border-[#B7F000] rounded-xl px-4 py-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#1A2400]">
                          {appliedPromo.code}
                        </p>
                        <p className="text-[11px] text-[#1A2400]">
                          − MWK {appliedPromo.discount_amount.toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={removePromo}
                        className="text-[10px] uppercase tracking-widest text-[#8B2E2E] font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        value={promoInput}
                        onChange={(e) =>
                          setPromoInput(e.target.value.toUpperCase())
                        }
                        placeholder="Enter code"
                        className="flex-1 border border-[#EAE2D6] rounded-xl px-3 py-2.5 text-xs uppercase tracking-wider outline-none focus:border-[#2B2118]"
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        disabled={applyingPromo}
                        className="bg-[#2B2118] text-[#F5F1EA] px-4 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest disabled:opacity-50"
                      >
                        {applyingPromo ? "Checking..." : "Apply"}
                      </button>
                    </div>
                  )}

                  {promoError && (
                    <p className="text-[11px] text-red-600 font-semibold mt-1.5">
                      {promoError}
                    </p>
                  )}
                </div>

                <div className="border-t border-[#EAE2D6] pt-3 space-y-1.5 text-xs mb-4">
                  <div className="flex justify-between">
                    <span className="text-[#7A6B5D]">Subtotal</span>
                    <span>MWK {subtotal.toLocaleString()}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-[#2E7D32] font-semibold">
                      <span>Discount ({appliedPromo?.code})</span>
                      <span>− MWK {discount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-[#7A6B5D]">
                      Delivery {isLilongwe ? "(Lilongwe)" : `(${district})`}
                    </span>
                    <span
                      className={
                        deliveryFee === 0 ? "text-[#2E7D32] font-bold" : ""
                      }
                    >
                      {deliveryFee === 0
                        ? "FREE (Lilongwe > MWK 500k)"
                        : `MWK ${deliveryFee.toLocaleString()}`}
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#EAE2D6] pt-4 flex justify-between text-lg font-semibold mb-6">
                  <span>Pay 100% Now</span>
                  <span>MWK {total.toLocaleString()}</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B7F000] text-[#1A2400] py-4 text-xs tracking-[0.22em] uppercase font-bold hover:brightness-105 transition-all disabled:opacity-50"
                >
                  {submitting
                    ? "Confirming..."
                    : paychanguReady
                    ? "Pay with PayChangu (100% Upfront)"
                    : "Pay 100% Upfront & Confirm"}
                </button>

                <p className="text-[10px] text-center text-[#7A6B5D] mt-3">
                  Support / WhatsApp: <strong>0986 182 630</strong>
                </p>
                <p className="text-[10px] text-center text-[#7A6B5D] mt-1">
                  By paying you accept our{" "}
                  <Link
                    href="/refund-policy"
                    className="underline font-semibold"
                  >
                    Refund &amp; Rental Policy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}