"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type ProductStatus = "draft" | "active" | "sold" | "archived";

type Product = {
  id: string;
  name: string;
  slug?: string;
  description: string | null;
  category: string;
  price: number;
  status: ProductStatus | string;
  image_urls: string[] | null;
  sold_at?: string | null;
  created_at?: string;
};

type Variant = {
  size: string;
  color: string;
  sku: string;
  stock_quantity: number;
};

type Order = {
  id: string;
  payment_ref: string;
  customer_name: string;
  email: string | null;
  phone: string;
  whatsapp_phone: string | null;
  district: string | null;
  area: string | null;
  landmark: string | null;
  address: string | null;
  delivery_notes: string | null;
  map_pin_url: string | null;
  payment_method: string | null;
  payment_status: string | null;
  status: string;
  items: any[];
  subtotal: number | null;
  delivery_fee: number | null;
  total_amount: number;
  promo_code?: string | null;
  discount_amount?: number | null;
  has_shoot_rental: boolean | null;
  shoot_date: string | null;
  shoot_time: string | null;
  rental_returned?: boolean | null;
  rental_returned_at?: string | null;
  tracking_number: string | null;
  created_at: string;
};

type PlugPost = {
  id: string;
  user_key: string;
  user_name: string;
  caption: string | null;
  media_url: string;
  product_slug?: string | null;
  is_featured?: boolean | null;
  created_at?: string;
};

type PlugReport = {
  id: string;
  post_id: string | null;
  comment_id?: string | null;
  reporter_key?: string | null;
  reason?: string | null;
  created_at?: string;
};

type PromoCode = {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_amount: number | null;
  max_uses: number | null;
  used_count: number;
  active: boolean;
  expires_at: string | null;
  created_at?: string;
};

const PRODUCT_CATEGORIES = [
  "Women",
  "Men",
  "Accessories",
  "Footwear",
  "Clothing",
  "Sneakers",
  "Bags",
  "Other",
];

const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

const PAID_STATUSES = ["paid", "processing", "shipped", "delivered"];

function rentalDaysDiff(dateStr?: string | null) {
  if (!dateStr) return 0;
  const shoot = new Date(dateStr);
  const today = new Date();
  const start = new Date(
    shoot.getFullYear(),
    shoot.getMonth(),
    shoot.getDate()
  ).getTime();
  const now = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ).getTime();
  return Math.round((start - now) / 86400000);
}

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);

  // Auth
  const [checking, setChecking] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Tabs
  const [activeTab, setActiveTab] = useState<
    "overview" | "products" | "orders" | "rentals" | "promos" | "plug"
  >("overview");

  // Products
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Women");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<ProductStatus>("active");
  const [photos, setPhotos] = useState<File[]>([]);
  const [variants, setVariants] = useState<Variant[]>([
    { size: "", color: "", sku: "", stock_quantity: 1 },
  ]);
  const [saving, setSaving] = useState(false);

  // Edit product
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("Women");
  const [editPrice, setEditPrice] = useState("");
  const [editStatus, setEditStatus] = useState<ProductStatus>("active");
  const [editPhotos, setEditPhotos] = useState<string[]>([]);
  const [editNewPhotos, setEditNewPhotos] = useState<File[]>([]);
  const [editSaving, setEditSaving] = useState(false);

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");
  const [trackingDrafts, setTrackingDrafts] = useState<{ [id: string]: string }>(
    {}
  );

  // PLUG
  const [plugPosts, setPlugPosts] = useState<PlugPost[]>([]);
  const [plugReports, setPlugReports] = useState<PlugReport[]>([]);
  const [plugLoading, setPlugLoading] = useState(false);

  // Promos
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [promosLoading, setPromosLoading] = useState(false);
  const [pCode, setPCode] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pType, setPType] = useState<"percent" | "fixed">("percent");
  const [pValue, setPValue] = useState("");
  const [pMin, setPMin] = useState("");
  const [pMax, setPMax] = useState("");
  const [pExpires, setPExpires] = useState("");
  const [creatingPromo, setCreatingPromo] = useState(false);

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setChecking(false);
        return;
      }
      const { data: admin, error } = await supabase.rpc("is_admin");
      if (!error && admin === true) {
        setLoggedIn(true);
      } else {
        await supabase.auth.signOut();
      }
      setChecking(false);
    }
    void checkSession();
  }, [supabase]);

  useEffect(() => {
    if (loggedIn) {
      void loadProducts();
      void loadOrders();
      void loadPlugPosts();
      void loadPlugReports();
      void loadPromos();
    }
  }, [loggedIn]);

  // ================= LOADERS =================
  async function loadProducts() {
    setProductsLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select(
        "id, name, slug, description, category, price, status, image_urls, sold_at, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) setMessage(error.message);
    else setProducts((data || []) as Product[]);
    setProductsLoading(false);
  }

  async function loadOrders() {
    setOrdersLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setOrders(data as Order[]);
        const drafts: { [id: string]: string } = {};
        (data as Order[]).forEach((o) => {
          drafts[o.id] = o.tracking_number || "";
        });
        setTrackingDrafts(drafts);
      }
    } finally {
      setOrdersLoading(false);
    }
  }

  async function loadPlugPosts() {
    setPlugLoading(true);
    try {
      const { data, error } = await supabase
        .from("plug_posts")
        .select("*")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && data) setPlugPosts(data as PlugPost[]);
    } finally {
      setPlugLoading(false);
    }
  }

  async function loadPlugReports() {
    try {
      const { data } = await supabase
        .from("plug_reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(60);
      setPlugReports((data || []) as PlugReport[]);
    } catch {
      setPlugReports([]);
    }
  }

  async function loadPromos() {
    setPromosLoading(true);
    try {
      const { data, error } = await supabase
        .from("promo_codes")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) setPromos(data as PromoCode[]);
    } finally {
      setPromosLoading(false);
    }
  }

  // ================= AUTH =================
  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const { data: admin, error: roleError } = await supabase.rpc("is_admin");
    if (roleError || admin !== true) {
      await supabase.auth.signOut();
      setMessage("Access denied. This account is not an administrator.");
      setLoading(false);
      return;
    }

    setLoggedIn(true);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setPassword("");
    setMessage("");
  }

  // ================= PRODUCT HELPERS =================
  function addPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files || []);
    const allowed = selected.filter(
      (file) => file.type.startsWith("image/") && file.size <= 8 * 1024 * 1024
    );
    if (allowed.length !== selected.length) {
      setMessage("Some photos were skipped. Use images smaller than 8 MB.");
    }
    setPhotos((current) => [...current, ...allowed]);
    event.target.value = "";
  }

  function updateVariant(
    index: number,
    field: keyof Variant,
    value: string | number
  ) {
    setVariants((current) =>
      current.map((variant, i) =>
        i === index ? { ...variant, [field]: value } : variant
      )
    );
  }

  async function uploadPhotos(files: File[], productId: string) {
    const urls: string[] = [];
    for (const photo of files) {
      const safeName = photo.name.replace(/[^a-zA-Z0-9.-]/g, "-");
      const path = `${productId}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, photo, { cacheControl: "3600", upsert: false });

      if (error) throw new Error(`Photo upload failed: ${error.message}`);

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!name.trim() || !price || Number(price) < 0) {
      setMessage("Enter a product name and a valid price.");
      return;
    }
    if (photos.length === 0) {
      setMessage("Please upload at least one product photo.");
      return;
    }

    const cleanVariants = variants.filter(
      (v) =>
        v.size.trim() || v.color.trim() || v.sku.trim() || v.stock_quantity > 0
    );

    setSaving(true);
    try {
      const slug =
        name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-") +
        "-" +
        Date.now();

      const { data: product, error } = await supabase
        .from("products")
        .insert({
          name: name.trim(),
          slug,
          description: description.trim(),
          category,
          price: Number(price),
          image_urls: [],
          status,
        })
        .select("id")
        .single();

      if (error || !product)
        throw new Error(error?.message || "Could not create product.");

      const imageUrls = await uploadPhotos(photos, product.id);
      const { error: imageError } = await supabase
        .from("products")
        .update({ image_urls: imageUrls })
        .eq("id", product.id);

      if (imageError) throw new Error(imageError.message);

      if (cleanVariants.length > 0) {
        const rows = cleanVariants.map((v) => ({
          product_id: product.id,
          size: v.size.trim() || null,
          color: v.color.trim() || null,
          sku: v.sku.trim() || null,
          stock_quantity: Number(v.stock_quantity),
        }));
        const { error: variantError } = await supabase
          .from("product_variants")
          .insert(rows);
        if (variantError) throw new Error(variantError.message);
      }

      setMessage("Product successfully added!");
      setName("");
      setDescription("");
      setCategory("Women");
      setPrice("");
      setStatus("active");
      setPhotos([]);
      setVariants([{ size: "", color: "", sku: "", stock_quantity: 1 }]);
      await loadProducts();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
      await loadProducts();
    } finally {
      setSaving(false);
    }
  }

  function openEditor(product: Product) {
    setEditingProduct(product);
    setEditName(product.name);
    setEditDescription(product.description || "");
    setEditCategory(product.category);
    setEditPrice(String(product.price));
    setEditStatus((product.status as ProductStatus) || "active");
    setEditPhotos(product.image_urls || []);
    setEditNewPhotos([]);
    setMessage("");
  }

  function closeEditor() {
    setEditingProduct(null);
    setEditNewPhotos([]);
  }

  function moveEditPhoto(index: number, direction: number) {
    setEditPhotos((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function saveEditedProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingProduct) return;
    if (!editName.trim() || !editPrice || Number(editPrice) < 0) {
      setMessage("Enter a valid product name and price.");
      return;
    }
    if (editPhotos.length + editNewPhotos.length === 0) {
      setMessage("A product must have at least one photo.");
      return;
    }

    setEditSaving(true);
    setMessage("");

    try {
      const uploadedUrls = await uploadPhotos(editNewPhotos, editingProduct.id);
      const finalPhotos = [...editPhotos, ...uploadedUrls];

      const { error } = await supabase
        .from("products")
        .update({
          name: editName.trim(),
          description: editDescription.trim(),
          category: editCategory,
          price: Number(editPrice),
          status: editStatus,
          image_urls: finalPhotos,
        })
        .eq("id", editingProduct.id);

      if (error) throw new Error(error.message);

      setMessage("Product updated successfully!");
      closeEditor();
      await loadProducts();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Could not update product."
      );
    } finally {
      setEditSaving(false);
    }
  }

  async function quickChangeStatus(
    product: Product,
    newStatus: ProductStatus
  ) {
    setMessage("");
    const { error } = await supabase
      .from("products")
      .update({ status: newStatus })
      .eq("id", product.id);

    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(`"${product.name}" marked as ${newStatus}.`);
    await loadProducts();
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}" and its photos?`)) return;
    setMessage("");

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);
    if (error) {
      setMessage(error.message);
      return;
    }

    const paths = (product.image_urls || [])
      .map((url) => {
        const marker = "/product-images/";
        const index = url.indexOf(marker);
        return index >= 0
          ? decodeURIComponent(url.slice(index + marker.length))
          : null;
      })
      .filter((p): p is string => p !== null);

    if (paths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from("product-images")
        .remove(paths);
      if (storageError) {
        setMessage(
          `Product deleted, but some photos could not be removed: ${storageError.message}`
        );
      } else {
        setMessage("Product and its photos deleted.");
      }
    } else {
      setMessage("Product deleted.");
    }
    await loadProducts();
  }

  // ================= ORDERS HELPERS =================
  async function updateOrderStatus(order: Order, newStatus: string) {
    setMessage("");
    const patch: Record<string, any> = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };
    if (newStatus === "paid") patch.payment_status = "paid_100_percent_upfront";
    if (newStatus === "shipped") patch.shipped_at = new Date().toISOString();
    if (newStatus === "delivered") patch.delivered_at = new Date().toISOString();

    const tracking = trackingDrafts[order.id];
    if (tracking !== undefined)
      patch.tracking_number = tracking.trim() || null;

    const { error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", order.id);
    if (error) {
      setMessage(error.message);
      return;
    }

    if (["paid", "processing", "shipped", "delivered"].includes(newStatus)) {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    await fetch("/api/notify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        event: newStatus,
        order: {
          payment_ref: order.payment_ref,
          customer_name: order.customer_name,
          email: order.email,
          whatsapp_phone: order.whatsapp_phone,
          phone: order.phone,
          total_amount: order.total_amount,
          items: order.items,
          status: newStatus,
        },
      }),
    });
  } catch {}
}

    setMessage(`Order ${order.payment_ref} updated to ${newStatus}.`);
    await loadOrders();
  }

  async function saveTrackingNumber(order: Order) {
    const tracking = (trackingDrafts[order.id] || "").trim();
    const { error } = await supabase
      .from("orders")
      .update({
        tracking_number: tracking || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    if (error) setMessage(error.message);
    else {
      setMessage(`Tracking saved for ${order.payment_ref}.`);
      await loadOrders();
    }
  }

  // ================= RENTALS =================
  async function toggleRentalReturned(order: Order) {
    const isReturned = Boolean(order.rental_returned);
    const { error } = await supabase
      .from("orders")
      .update({
        rental_returned: !isReturned,
        rental_returned_at: !isReturned ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    if (error) setMessage(error.message);
    else {
      setMessage(
        `Rental ${order.payment_ref} marked as ${
          !isReturned ? "RETURNED" : "NOT returned"
        }.`
      );
      await loadOrders();
    }
  }

  // ================= PLUG =================
  async function toggleFeaturePost(post: PlugPost) {
    const { error } = await supabase
      .from("plug_posts")
      .update({ is_featured: !post.is_featured })
      .eq("id", post.id);

    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(
      `Post ${post.is_featured ? "unfeatured" : "featured"} successfully.`
    );
    await loadPlugPosts();
  }

  async function deletePlugPost(post: PlugPost) {
    if (!window.confirm("Delete this PLUG post?")) return;
    const { error } = await supabase
      .from("plug_posts")
      .delete()
      .eq("id", post.id);
    if (error) setMessage(error.message);
    else {
      setMessage("PLUG post deleted.");
      await loadPlugPosts();
      await loadPlugReports();
    }
  }

  async function clearReport(report: PlugReport) {
    const { error } = await supabase
      .from("plug_reports")
      .delete()
      .eq("id", report.id);
    if (!error) await loadPlugReports();
  }

  // ================= PROMOS =================
  async function createPromo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!pCode.trim() || !pValue || Number(pValue) <= 0) {
      setMessage("Enter a promo code and a valid discount value.");
      return;
    }

    setCreatingPromo(true);
    try {
      const { error } = await supabase.from("promo_codes").insert([
        {
          code: pCode.trim().toUpperCase(),
          description: pDesc.trim() || null,
          discount_type: pType,
          discount_value: Number(pValue),
          min_order_amount: pMin ? Number(pMin) : 0,
          max_uses: pMax ? Number(pMax) : null,
          expires_at: pExpires
            ? new Date(pExpires + "T23:59:59").toISOString()
            : null,
          active: true,
        },
      ]);

      if (error) throw new Error(error.message);

      setMessage(`Promo ${pCode.toUpperCase()} created.`);
      setPCode("");
      setPDesc("");
      setPValue("");
      setPMin("");
      setPMax("");
      setPExpires("");
      setPType("percent");
      await loadPromos();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Could not create promo."
      );
    } finally {
      setCreatingPromo(false);
    }
  }

  async function togglePromoActive(promo: PromoCode) {
    const { error } = await supabase
      .from("promo_codes")
      .update({ active: !promo.active })
      .eq("id", promo.id);
    if (error) setMessage(error.message);
    else await loadPromos();
  }

  async function deletePromo(promo: PromoCode) {
    if (!window.confirm(`Delete promo ${promo.code}?`)) return;
    const { error } = await supabase
      .from("promo_codes")
      .delete()
      .eq("id", promo.id);
    if (error) setMessage(error.message);
    else {
      setMessage(`Promo ${promo.code} deleted.`);
      await loadPromos();
    }
  }

  // ================= KPIs =================
  const kpis = useMemo(() => {
    const paidOrders = orders.filter((o) => PAID_STATUSES.includes(o.status));
    const totalRevenue = paidOrders.reduce(
      (s, o) => s + Number(o.total_amount || 0),
      0
    );

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayOrders = paidOrders.filter(
      (o) => (o.created_at || "").slice(0, 10) === todayStr
    );
    const todayRevenue = todayOrders.reduce(
      (s, o) => s + Number(o.total_amount || 0),
      0
    );

    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const activeProducts = products.filter((p) => p.status === "active").length;

    const sold24h = products.filter(
      (p) =>
        p.status === "sold" &&
        p.sold_at &&
        Date.now() - new Date(p.sold_at).getTime() < 86400000
    ).length;

    const rentals = orders.filter((o) => o.has_shoot_rental);
    const activeRentals = rentals.filter(
      (o) => PAID_STATUSES.includes(o.status) && !o.rental_returned
    );
    const overdueRentals = activeRentals.filter(
      (o) => o.shoot_date && rentalDaysDiff(o.shoot_date) < 0
    );

    return {
      totalRevenue,
      todayRevenue,
      todayCount: todayOrders.length,
      paidCount: paidOrders.length,
      pendingOrders,
      activeProducts,
      sold24h,
      rentalsCount: rentals.length,
      activeRentals: activeRentals.length,
      overdueRentals: overdueRentals.length,
    };
  }, [orders, products]);

  // ================= RENDER =================
  if (checking) {
    return (
      <main className="min-h-screen bg-[#241D18] flex items-center justify-center text-[#F5F1EA] text-sm tracking-widest uppercase">
        Checking administrator access...
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="min-h-screen bg-[#241D18] flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-[#F5F1EA] p-8 rounded-2xl shadow-2xl">
          <p className="text-center text-xs tracking-[0.35em] text-[#8C6D46]">
            KAUNJIKA PLUG
          </p>
          <h1 className="mt-5 text-center font-serif-luxury text-3xl font-semibold text-[#2B2118]">
            Administrator Login
          </h1>
          <p className="mt-2 text-center text-sm text-[#7A6B5D]">
            Secure store management.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin email"
              className="w-full border border-[#EAE2D6] bg-white px-4 py-3 text-sm text-[#2B2118] rounded-xl outline-none focus:border-[#2B2118]"
            />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full border border-[#EAE2D6] bg-white px-4 py-3 text-sm text-[#2B2118] rounded-xl outline-none focus:border-[#2B2118]"
            />
            {message && <p className="text-sm text-red-600">{message}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2B2118] py-4 text-xs tracking-[0.22em] uppercase text-[#F5F1EA] hover:bg-[#4A3E33] disabled:opacity-50 rounded-xl font-bold"
            >
              {loading ? "VERIFYING..." : "SIGN IN"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orderFilter === "rentals"
      ? orders.filter((o) => o.has_shoot_rental)
      : orders.filter((o) => o.status === orderFilter);

  const rentalOrders = orders
    .filter((o) => o.has_shoot_rental)
    .sort((a, b) => {
      const da = a.shoot_date ? new Date(a.shoot_date).getTime() : 0;
      const db = b.shoot_date ? new Date(b.shoot_date).getTime() : 0;
      return da - db;
    });

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "products", label: `Products (${products.length})` },
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "rentals", label: `Rentals (${kpis.activeRentals})` },
    { id: "promos", label: `Promos (${promos.length})` },
    { id: "plug", label: `PLUG (${plugPosts.length})` },
  ] as const;

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      {/* Header */}
      <header className="border-b border-[#EAE2D6] bg-white px-5 py-5 md:px-10 sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.3em] text-[#8C6D46] uppercase">
              KAUNJIKA PLUG · ADMIN
            </p>
            <h1 className="font-serif-luxury text-2xl md:text-3xl font-semibold">
              Store Operations
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="border border-[#2B2118]/20 px-4 py-2 text-xs uppercase tracking-widest rounded-xl hover:border-[#2B2118]"
            >
              View Store
            </Link>
            <button
              onClick={handleLogout}
              className="bg-[#2B2118] text-[#F5F1EA] px-4 py-2 text-xs uppercase tracking-widest rounded-xl hover:bg-[#4A3E33]"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-5 md:px-10 pt-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-[#2B2118] text-[#F5F1EA]"
                  : "bg-white text-[#5A4A3A] border border-[#EAE2D6] hover:border-[#2B2118]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {message && (
          <p className="mt-4 border border-[#B7F000] bg-[#B7F000]/15 text-[#1A2400] px-4 py-3 text-xs font-semibold rounded-xl">
            {message}
          </p>
        )}
      </div>

      {/* ================= OVERVIEW ================= */}
      {activeTab === "overview" && (
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-8 space-y-8">
          {/* KPI cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
                Total Revenue (Paid)
              </p>
              <p className="font-serif-luxury text-3xl font-semibold mt-1">
                MWK {kpis.totalRevenue.toLocaleString()}
              </p>
              <p className="text-[11px] text-[#2E7D32] font-semibold mt-1">
                {kpis.paidCount} paid orders
              </p>
            </div>

            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
                Today&apos;s Revenue
              </p>
              <p className="font-serif-luxury text-3xl font-semibold mt-1">
                MWK {kpis.todayRevenue.toLocaleString()}
              </p>
              <p className="text-[11px] text-[#7A6B5D] mt-1">
                {kpis.todayCount} orders today
              </p>
            </div>

            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
                Pending Payments
              </p>
              <p className="font-serif-luxury text-3xl font-semibold mt-1">
                {kpis.pendingOrders}
              </p>
              <p className="text-[11px] text-[#8B2E2E] mt-1">
                Awaiting 100% upfront payment
              </p>
            </div>

            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
                Active Products
              </p>
              <p className="font-serif-luxury text-3xl font-semibold mt-1">
                {kpis.activeProducts}
              </p>
              <p className="text-[11px] text-[#2E7D32] mt-1">
                {kpis.sold24h} sold in last 24h
              </p>
            </div>
          </div>

          {/* Rentals KPI */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-[#241D18] text-[#F5F1EA] rounded-2xl p-5 border border-white/10">
              <p className="text-[10px] uppercase tracking-widest text-[#C9B18C] font-bold">
                Shoot Rentals Out
              </p>
              <p className="font-serif-luxury text-4xl font-semibold mt-1 text-[#B7F000]">
                {kpis.activeRentals}
              </p>
              <p className="text-[11px] text-[#F5F1EA]/65 mt-1">
                {kpis.rentalsCount} total rentals
              </p>
            </div>

            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
                Overdue Rentals
              </p>
              <p
                className={`font-serif-luxury text-4xl font-semibold mt-1 ${
                  kpis.overdueRentals > 0 ? "text-[#8B2E2E]" : "text-[#2E7D32]"
                }`}
              >
                {kpis.overdueRentals}
              </p>
              <p className="text-[11px] text-[#7A6B5D] mt-1">
                {kpis.overdueRentals > 0
                  ? "Action needed — check Rentals tab"
                  : "All rentals on schedule"}
              </p>
            </div>

            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
                Active Promos
              </p>
              <p className="font-serif-luxury text-4xl font-semibold mt-1">
                {promos.filter((p) => p.active).length}
              </p>
              <p className="text-[11px] text-[#7A6B5D] mt-1">
                {promos.reduce((s, p) => s + Number(p.used_count || 0), 0)} total uses
              </p>
            </div>
          </div>

          {/* Recent orders preview */}
          <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-luxury text-2xl font-semibold">
                Recent Orders
              </h2>
              <button
                onClick={() => setActiveTab("orders")}
                className="text-[11px] uppercase tracking-widest underline font-bold"
              >
                View all →
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="text-sm text-[#7A6B5D]">No orders yet.</p>
            ) : (
              <div className="space-y-2">
                {orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between gap-3 border border-[#EAE2D6] rounded-xl px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold">{o.payment_ref}</p>
                      <p className="text-[11px] text-[#7A6B5D]">
                        {o.customer_name} · {o.phone}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        MWK {Number(o.total_amount).toLocaleString()}
                      </p>
                      <span className="text-[10px] font-bold uppercase text-[#2E5B00]">
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rentals due soon */}
          <div className="bg-white border border-[#EAE2D6] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-luxury text-2xl font-semibold">
                Rentals Due / Overdue
              </h2>
              <button
                onClick={() => setActiveTab("rentals")}
                className="text-[11px] uppercase tracking-widest underline font-bold"
              >
                Open calendar →
              </button>
            </div>

            {rentalOrders.filter((o) => !o.rental_returned).length === 0 ? (
              <p className="text-sm text-[#7A6B5D]">No active rentals.</p>
            ) : (
              <div className="space-y-2">
                {rentalOrders
                  .filter((o) => !o.rental_returned)
                  .slice(0, 5)
                  .map((o) => {
                    const diff = rentalDaysDiff(o.shoot_date);
                    const label =
                      diff === 0
                        ? "Today"
                        : diff > 0
                        ? `In ${diff} day${diff > 1 ? "s" : ""}`
                        : `Overdue ${Math.abs(diff)} day${
                            Math.abs(diff) > 1 ? "s" : ""
                          }`;
                    return (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-3 border border-[#EAE2D6] rounded-xl px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold">{o.payment_ref}</p>
                          <p className="text-[11px] text-[#7A6B5D]">
                            {o.customer_name} · Shoot {o.shoot_date || "—"}{" "}
                            {o.shoot_time || ""}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                            diff < 0
                              ? "bg-[#8B2E2E] text-white"
                              : diff === 0
                              ? "bg-[#D4AF37] text-[#1A1400]"
                              : "bg-[#B7F000] text-[#1A2400]"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= PRODUCTS ================= */}
      {activeTab === "products" && (
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[1fr_1.1fr] md:px-10">
          <section className="rounded-2xl border border-[#EAE2D6] bg-white p-6 md:p-8">
            <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
              INVENTORY
            </p>
            <h2 className="mt-1 font-serif-luxury text-2xl font-semibold">
              Add a 1-of-1 Product
            </h2>
            <p className="mt-1 text-xs text-[#7A6B5D]">
              Products with status <strong>active</strong> appear in the Shop immediately.
            </p>

            <form onSubmit={saveProduct} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                  Product Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Example: Vintage Oversized Blazer"
                  className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Condition, measurements, style notes..."
                  className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-[#EAE2D6] rounded-xl bg-white px-3 py-3 text-sm outline-none"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                    Price (MWK)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="65000"
                    className="w-full border border-[#EAE2D6] rounded-xl px-3 py-3 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                    className="w-full border border-[#EAE2D6] rounded-xl bg-white px-3 py-3 text-sm outline-none"
                  >
                    <option value="active">Active (Visible)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="sold">Sold</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-[#EAE2D6] pt-4">
                <h3 className="text-sm font-semibold">Product Photos</h3>
                <p className="text-xs text-[#7A6B5D]">
                  First photo is the main shop image. Max 8MB each.
                </p>

                <label className="mt-3 flex cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#C9B18C] bg-[#FAF7F2] px-5 py-6 text-center rounded-xl">
                  <span className="text-xl text-[#8C6D46]">＋</span>
                  <span className="mt-1 text-xs font-semibold">
                    Choose product photos
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={addPhotos}
                    className="hidden"
                  />
                </label>

                {photos.map((photo, index) => (
                  <div
                    key={`${photo.name}-${index}`}
                    className="mt-2 flex items-center justify-between border border-[#EAE2D6] rounded-xl px-3 py-2 text-xs"
                  >
                    <span className="truncate">
                      {index + 1}. {photo.name} {index === 0 ? "· Main" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((c) => c.filter((_, i) => i !== index))
                      }
                      className="text-red-600 font-semibold ml-2"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#EAE2D6] pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Sizes, Colours &amp; Stock
                    </h3>
                    <p className="text-[11px] text-[#7A6B5D]">
                      For 1-of-1 items use stock = 1.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((c) => [
                        ...c,
                        { size: "", color: "", sku: "", stock_quantity: 1 },
                      ])
                    }
                    className="border border-[#C9B18C] px-3 py-1.5 text-xs rounded-lg"
                  >
                    + Add option
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {variants.map((variant, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-2 gap-2 bg-[#FAF7F2] p-3 rounded-xl"
                    >
                      <input
                        value={variant.size}
                        onChange={(e) =>
                          updateVariant(index, "size", e.target.value)
                        }
                        placeholder="Size (e.g. M)"
                        className="border border-[#EAE2D6] bg-white px-3 py-2 text-xs rounded-lg"
                      />
                      <input
                        value={variant.color}
                        onChange={(e) =>
                          updateVariant(index, "color", e.target.value)
                        }
                        placeholder="Colour"
                        className="border border-[#EAE2D6] bg-white px-3 py-2 text-xs rounded-lg"
                      />
                      <input
                        value={variant.sku}
                        onChange={(e) =>
                          updateVariant(index, "sku", e.target.value)
                        }
                        placeholder="SKU (optional)"
                        className="border border-[#EAE2D6] bg-white px-3 py-2 text-xs rounded-lg"
                      />
                      <input
                        type="number"
                        min="0"
                        value={variant.stock_quantity}
                        onChange={(e) =>
                          updateVariant(
                            index,
                            "stock_quantity",
                            Number(e.target.value)
                          )
                        }
                        placeholder="Stock"
                        className="border border-[#EAE2D6] bg-white px-3 py-2 text-xs rounded-lg"
                      />
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setVariants((c) => c.filter((_, i) => i !== index))
                          }
                          className="col-span-2 text-left text-[11px] text-red-600"
                        >
                          Remove option
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#2B2118] py-4 text-xs tracking-[0.22em] uppercase text-[#F5F1EA] hover:bg-[#4A3E33] disabled:opacity-50 rounded-xl font-bold"
              >
                {saving ? "SAVING PRODUCT..." : "SAVE PRODUCT"}
              </button>
            </form>
          </section>

          <section>
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
                  CATALOGUE
                </p>
                <h2 className="font-serif-luxury text-2xl font-semibold">
                  Store Products
                </h2>
              </div>
              <button
                onClick={loadProducts}
                className="border border-[#2B2118]/20 px-4 py-2 text-xs uppercase tracking-widest rounded-xl hover:bg-[#2B2118] hover:text-[#F5F1EA]"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-3">
              {productsLoading ? (
                <p className="p-5 text-sm text-[#7A6B5D]">Loading products...</p>
              ) : products.length === 0 ? (
                <div className="border border-[#EAE2D6] bg-white rounded-2xl p-8 text-center text-sm text-[#7A6B5D]">
                  Your catalogue is empty.
                </div>
              ) : (
                products.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center gap-4 border border-[#EAE2D6] bg-white rounded-2xl p-4"
                  >
                    {product.image_urls?.[0] ? (
                      <img
                        src={product.image_urls[0]}
                        alt={product.name}
                        className="h-20 w-20 rounded-xl object-cover bg-[#F5F1EA]"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-xl bg-[#F5F1EA]" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-serif-luxury text-lg font-medium">
                          {product.name}
                        </h3>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                            product.status === "active"
                              ? "bg-[#B7F000] text-[#1A2400]"
                              : product.status === "sold"
                              ? "bg-[#8B2E2E] text-white"
                              : "bg-[#EAE2D6] text-[#5A4A3A]"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-[#8C6D46]">
                        MWK {Number(product.price).toLocaleString()}
                      </p>
                      <p className="text-[11px] text-[#7A6B5D]">
                        {product.category} · {product.image_urls?.length || 0}{" "}
                        photos
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <button
                        onClick={() => openEditor(product)}
                        className="border border-[#C9B18C] px-3 py-1.5 text-xs rounded-lg text-[#5A4A3A] hover:bg-[#FAF7F2]"
                      >
                        Edit
                      </button>
                      {product.status !== "active" ? (
                        <button
                          onClick={() => quickChangeStatus(product, "active")}
                          className="bg-[#B7F000] text-[#1A2400] px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg"
                        >
                          Mark Active
                        </button>
                      ) : (
                        <button
                          onClick={() => quickChangeStatus(product, "sold")}
                          className="bg-[#8B2E2E] text-white px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg"
                        >
                          Mark Sold
                        </button>
                      )}
                      <button
                        onClick={() => deleteProduct(product)}
                        className="px-3 py-1 text-[11px] text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* ================= ORDERS ================= */}
      {activeTab === "orders" && (
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
                FULFILLMENT
              </p>
              <h2 className="font-serif-luxury text-2xl font-semibold">
                Orders
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {["all", "pending", "paid", "processing", "shipped", "delivered"].map(
                (f) => (
                  <button
                    key={f}
                    onClick={() => setOrderFilter(f)}
                    className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-bold ${
                      orderFilter === f
                        ? "bg-[#2B2118] text-[#F5F1EA]"
                        : "bg-white border border-[#EAE2D6] text-[#5A4A3A]"
                    }`}
                  >
                    {f}
                  </button>
                )
              )}
              <button
                onClick={loadOrders}
                className="border border-[#2B2118]/20 px-4 py-2 rounded-full text-[11px] uppercase tracking-widest"
              >
                Refresh
              </button>
            </div>
          </div>

          {ordersLoading ? (
            <p className="text-sm text-[#7A6B5D]">Loading orders...</p>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-10 text-center text-sm text-[#7A6B5D]">
              No orders in this view yet.
            </div>
          ) : (
            <div className="space-y-5">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#EAE2D6] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAE2D6] pb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-sm">{order.payment_ref}</p>
                        {order.has_shoot_rental && (
                          <span className="bg-[#B7F000] text-[#1A2400] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                            🎥 Shoot Rental
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                            order.status === "delivered"
                              ? "bg-[#22C55E] text-white"
                              : order.status === "shipped"
                              ? "bg-[#2B2118] text-[#F5F1EA]"
                              : order.status === "paid"
                              ? "bg-[#B7F000] text-[#1A2400]"
                              : "bg-[#EAE2D6] text-[#5A4A3A]"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#7A6B5D] mt-1">
                        {new Date(order.created_at).toLocaleString()} ·{" "}
                        {order.customer_name} · {order.phone}
                        {order.whatsapp_phone
                          ? ` · WhatsApp: ${order.whatsapp_phone}`
                          : ""}
                      </p>
                      {order.email && (
                        <p className="text-xs text-[#7A6B5D]">
                          Email: {order.email}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold">
                        MWK {Number(order.total_amount).toLocaleString()}
                      </p>
                      {order.promo_code && (
                        <p className="text-[10px] text-[#2E7D32] font-bold uppercase">
                          Promo: {order.promo_code} (-MWK{" "}
                          {Number(order.discount_amount || 0).toLocaleString()})
                        </p>
                      )}
                      <p className="text-[11px] text-[#7A6B5D]">
                        {order.payment_method || "PayChangu"} ·{" "}
                        {order.payment_status || "paid"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold uppercase tracking-widest text-[#7A6B5D] mb-1.5">
                        Items
                      </p>
                      <ul className="space-y-1.5">
                        {(order.items || []).map((item: any, idx: number) => (
                          <li
                            key={idx}
                            className="flex justify-between gap-2 bg-[#FAF7F2] px-3 py-2 rounded-lg"
                          >
                            <span>
                              {item.orderType === "shoot_rental" ? "🎥 " : ""}
                              {item.name} {item.size ? `(${item.size})` : ""}
                            </span>
                            <strong>
                              MWK {Number(item.price).toLocaleString()}
                            </strong>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-bold uppercase tracking-widest text-[#7A6B5D]">
                        Delivery &amp; Map Pin 📍
                      </p>
                      <p className="text-[#3A2F25]">
                        {order.area}, {order.landmark}, {order.district}
                      </p>
                      {order.delivery_notes && (
                        <p className="text-[#7A6B5D]">
                          Note: {order.delivery_notes}
                        </p>
                      )}
                      {order.map_pin_url && (
                        <a
                          href={order.map_pin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block underline font-bold text-[#2B2118]"
                        >
                          Open Google Map Pin 📍
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-[#EAE2D6] pt-4 flex flex-wrap items-end gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-[#7A6B5D] mb-1">
                        Update Status
                      </label>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order, e.target.value)
                        }
                        className="border border-[#EAE2D6] rounded-xl px-3 py-2 text-xs bg-white"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-[10px] uppercase tracking-widest text-[#7A6B5D] mb-1">
                        Courier / Tracking Number
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={trackingDrafts[order.id] || ""}
                          onChange={(e) =>
                            setTrackingDrafts({
                              ...trackingDrafts,
                              [order.id]: e.target.value,
                            })
                          }
                          placeholder="e.g. Courier ref"
                          className="flex-1 border border-[#EAE2D6] rounded-xl px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => saveTrackingNumber(order)}
                          className="bg-[#2B2118] text-[#F5F1EA] px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= RENTALS CALENDAR ================= */}
      {activeTab === "rentals" && (
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
                SHOOT RENTALS
              </p>
              <h2 className="font-serif-luxury text-2xl font-semibold">
                Rental Calendar
              </h2>
            </div>
            <button
              onClick={loadOrders}
              className="border border-[#2B2118]/20 px-4 py-2 rounded-full text-[11px] uppercase tracking-widest"
            >
              Refresh
            </button>
          </div>

          {rentalOrders.length === 0 ? (
            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-10 text-center text-sm text-[#7A6B5D]">
              No shoot rentals yet.
            </div>
          ) : (
            <div className="space-y-4">
              {rentalOrders.map((o) => {
                const diff = rentalDaysDiff(o.shoot_date);
                const isReturned = Boolean(o.rental_returned);
                const overdue = diff < 0 && !isReturned;
                const dueToday = diff === 0 && !isReturned;

                return (
                  <div
                    key={o.id}
                    className={`rounded-2xl border p-5 ${
                      isReturned
                        ? "bg-[#FAF7F2] border-[#EAE2D6] opacity-70"
                        : overdue
                        ? "bg-red-50 border-red-300"
                        : dueToday
                        ? "bg-[#D4AF37]/15 border-[#D4AF37]"
                        : "bg-white border-[#EAE2D6]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-sm">{o.payment_ref}</p>
                          {isReturned ? (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#2E7D32] text-white">
                              Returned
                            </span>
                          ) : overdue ? (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#8B2E2E] text-white">
                              Overdue {Math.abs(diff)} day
                              {Math.abs(diff) > 1 ? "s" : ""}
                            </span>
                          ) : dueToday ? (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#D4AF37] text-[#1A1400]">
                              Due Today
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#B7F000] text-[#1A2400]">
                              In {diff} day{diff > 1 ? "s" : ""}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#7A6B5D] mt-1">
                          {o.customer_name} · {o.phone}
                          {o.whatsapp_phone
                            ? ` · WhatsApp: ${o.whatsapp_phone}`
                            : ""}
                        </p>
                        <p className="text-xs text-[#3A2F25] mt-1">
                          Shoot:{" "}
                          <strong>
                            {o.shoot_date || "—"}{" "}
                            {o.shoot_time ? `· ${o.shoot_time}` : ""}
                          </strong>
                        </p>
                        <p className="text-xs text-[#5A4A3A] mt-1">
                          Items:{" "}
                          {(o.items || [])
                            .map((i: any) => `${i.name}${i.size ? ` (${i.size})` : ""}`)
                            .join(", ")}
                        </p>

                        {o.map_pin_url && (
                          <a
                            href={o.map_pin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-1 text-[11px] underline font-bold"
                          >
                            Open Map Pin 📍
                          </a>
                        )}

                        {o.rental_returned_at && (
                          <p className="text-[10px] text-[#7A6B5D] mt-1">
                            Returned:{" "}
                            {new Date(o.rental_returned_at).toLocaleString()}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 items-end">
                        {!isReturned && overdue && (
                          <div className="text-right">
                            <p className="text-[10px] uppercase tracking-widest text-[#8B2E2E] font-bold">
                              Late Penalty
                            </p>
                            <p className="text-xs text-[#8B2E2E] font-semibold">
                              MWK{" "}
                              {(Math.abs(diff) * 10000).toLocaleString()} (
                              {Math.abs(diff)} day
                              {Math.abs(diff) > 1 ? "s" : ""} × 10,000)
                            </p>
                          </div>
                        )}

                        <button
                          onClick={() => toggleRentalReturned(o)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest ${
                            isReturned
                              ? "bg-white border border-[#2B2118]/25 text-[#2B2118]"
                              : "bg-[#2B2118] text-[#F5F1EA] hover:bg-[#4A3E33]"
                          }`}
                        >
                          {isReturned ? "Undo Returned" : "Mark Returned"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= PROMOS ================= */}
      {activeTab === "promos" && (
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-8 grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-8">
          <section className="rounded-2xl border border-[#EAE2D6] bg-white p-6">
            <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
              MARKETING
            </p>
            <h2 className="mt-1 font-serif-luxury text-2xl font-semibold">
              Create Promo Code
            </h2>
            <p className="text-xs text-[#7A6B5D] mt-1">
              Discount applies at checkout (percent or fixed MWK).
            </p>

            <form onSubmit={createPromo} className="mt-5 space-y-3">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                  Code *
                </label>
                <input
                  required
                  value={pCode}
                  onChange={(e) => setPCode(e.target.value.toUpperCase())}
                  placeholder="KAUNJIKA10"
                  className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm uppercase tracking-wider outline-none focus:border-[#2B2118]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                  Description (optional)
                </label>
                <input
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="10% off new drop"
                  className="w-full border border-[#EAE2D6] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                    Type
                  </label>
                  <select
                    value={pType}
                    onChange={(e) =>
                      setPType(e.target.value as "percent" | "fixed")
                    }
                    className="w-full border border-[#EAE2D6] rounded-xl px-3 py-3 text-sm bg-white"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (MWK)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                    Value *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={pValue}
                    onChange={(e) => setPValue(e.target.value)}
                    placeholder={pType === "percent" ? "10" : "5000"}
                    className="w-full border border-[#EAE2D6] rounded-xl px-3 py-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                    Min Order (MWK)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={pMin}
                    onChange={(e) => setPMin(e.target.value)}
                    placeholder="0"
                    className="w-full border border-[#EAE2D6] rounded-xl px-3 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                    Max Uses
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={pMax}
                    onChange={(e) => setPMax(e.target.value)}
                    placeholder="Unlimited"
                    className="w-full border border-[#EAE2D6] rounded-xl px-3 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#5A4A3A] font-bold mb-1">
                  Expires On (optional)
                </label>
                <input
                  type="date"
                  value={pExpires}
                  onChange={(e) => setPExpires(e.target.value)}
                  className="w-full border border-[#EAE2D6] rounded-xl px-3 py-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={creatingPromo}
                className="w-full bg-[#2B2118] text-[#F5F1EA] py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#4A3E33] disabled:opacity-50"
              >
                {creatingPromo ? "Creating..." : "Create Promo"}
              </button>
            </form>
          </section>

          <section>
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
                  PROMO CODES
                </p>
                <h2 className="font-serif-luxury text-2xl font-semibold">
                  Active &amp; Past Promos
                </h2>
              </div>
              <button
                onClick={loadPromos}
                className="border border-[#2B2118]/20 px-4 py-2 text-xs uppercase tracking-widest rounded-xl"
              >
                Refresh
              </button>
            </div>

            {promosLoading ? (
              <p className="text-sm text-[#7A6B5D]">Loading promos...</p>
            ) : promos.length === 0 ? (
              <div className="bg-white border border-[#EAE2D6] rounded-2xl p-8 text-center text-sm text-[#7A6B5D]">
                No promo codes yet.
              </div>
            ) : (
              <div className="space-y-3">
                {promos.map((p) => {
                  const expired =
                    p.expires_at && new Date(p.expires_at) < new Date();
                  const limitReached =
                    p.max_uses !== null && p.used_count >= p.max_uses;
                  const effectivelyActive =
                    p.active && !expired && !limitReached;

                  return (
                    <div
                      key={p.id}
                      className="bg-white border border-[#EAE2D6] rounded-2xl p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-base tracking-wider">
                              {p.code}
                            </p>
                            <span
                              className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                                effectivelyActive
                                  ? "bg-[#B7F000] text-[#1A2400]"
                                  : "bg-[#EAE2D6] text-[#5A4A3A]"
                              }`}
                            >
                              {expired
                                ? "Expired"
                                : limitReached
                                ? "Limit reached"
                                : p.active
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </div>

                          {p.description && (
                            <p className="text-xs text-[#5A4A3A] mt-1">
                              {p.description}
                            </p>
                          )}

                          <p className="text-xs text-[#7A6B5D] mt-1">
                            {p.discount_type === "percent"
                              ? `${p.discount_value}% off`
                              : `MWK ${Number(
                                  p.discount_value
                                ).toLocaleString()} off`}
                            {p.min_order_amount
                              ? ` · Min MWK ${Number(
                                  p.min_order_amount
                                ).toLocaleString()}`
                              : ""}
                            {p.expires_at
                              ? ` · Expires ${new Date(
                                  p.expires_at
                                ).toLocaleDateString()}`
                              : ""}
                          </p>

                          <p className="text-[11px] text-[#7A6B5D] mt-1">
                            Used:{" "}
                            <strong>
                              {p.used_count}
                              {p.max_uses !== null ? ` / ${p.max_uses}` : ""}
                            </strong>
                          </p>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <button
                            onClick={() => togglePromoActive(p)}
                            className="border border-[#C9B18C] px-3 py-1.5 text-xs rounded-lg text-[#5A4A3A] hover:bg-[#FAF7F2]"
                          >
                            {p.active ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => deletePromo(p)}
                            className="text-xs text-red-600 font-semibold px-3 py-1"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= PLUG ================= */}
      {activeTab === "plug" && (
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
                COMMUNITY
              </p>
              <h2 className="font-serif-luxury text-2xl font-semibold">
                The PLUG Posts &amp; Reports
              </h2>
            </div>
            <button
              onClick={() => {
                loadPlugPosts();
                loadPlugReports();
              }}
              className="border border-[#2B2118]/20 px-4 py-2 rounded-full text-[11px] uppercase tracking-widest"
            >
              Refresh
            </button>
          </div>

          {/* Reports */}
          <div className="mb-8">
            <h3 className="font-serif-luxury text-xl mb-3">
              Reported Posts ({plugReports.length})
            </h3>
            {plugReports.length === 0 ? (
              <p className="text-xs text-[#7A6B5D]">No reports yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {plugReports.map((r) => (
                  <div
                    key={r.id}
                    className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs flex items-center justify-between gap-3"
                  >
                    <div>
                      <p>
                        Post ID:{" "}
                        <strong className="break-all">{r.post_id || "—"}</strong>
                      </p>
                      <p className="mt-0.5">
                        Reason: <strong>{r.reason || "—"}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => clearReport(r)}
                      className="bg-white border border-red-300 text-red-700 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest"
                    >
                      Dismiss
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {plugLoading ? (
            <p className="text-sm text-[#7A6B5D]">Loading PLUG posts...</p>
          ) : plugPosts.length === 0 ? (
            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-10 text-center text-sm text-[#7A6B5D]">
              No buyer posts yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {plugPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-2xl border border-[#EAE2D6] overflow-hidden"
                >
                  <div className="relative aspect-[4/5] bg-[#F5F1EA]">
                    <img
                      src={post.media_url}
                      alt={post.caption || "PLUG post"}
                      className="w-full h-full object-cover"
                    />
                    {post.is_featured && (
                      <span className="absolute top-2 left-2 bg-[#B7F000] text-[#1A2400] text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full">
                        ★ Featured
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="text-xs font-bold">{post.user_name}</p>
                    <p className="text-xs text-[#5A4A3A] mt-1">
                      {post.caption}
                    </p>
                    {post.product_slug && (
                      <p className="text-[10px] text-[#8C6D46] mt-1">
                        Tagged: {post.product_slug}
                      </p>
                    )}
                    <p className="text-[10px] text-[#7A6B5D] mt-2">
                      {post.created_at
                        ? new Date(post.created_at).toLocaleString()
                        : ""}
                    </p>

                    <div className="flex items-center gap-4 mt-3">
                      <button
                        onClick={() => toggleFeaturePost(post)}
                        className="text-xs font-bold uppercase tracking-widest text-[#8C6D46]"
                      >
                        {post.is_featured ? "Unfeature" : "Feature"}
                      </button>
                      <button
                        onClick={() => deletePlugPost(post)}
                        className="text-xs text-red-600 font-bold uppercase tracking-widest"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= EDIT PRODUCT MODAL ================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4">
          <div className="mx-auto my-6 max-w-2xl rounded-2xl bg-[#FAF7F2] p-6 shadow-2xl md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] tracking-[0.25em] text-[#8C6D46] uppercase">
                  PRODUCT MANAGEMENT
                </p>
                <h2 className="font-serif-luxury text-2xl font-semibold">
                  Edit product
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                className="border border-[#2B2118]/20 px-3 py-2 text-xs rounded-xl"
              >
                Close
              </button>
            </div>

            <form onSubmit={saveEditedProduct} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                  Product Name
                </label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full border border-[#EAE2D6] bg-white rounded-xl px-3 py-3 text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                    Price (MWK)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full border border-[#EAE2D6] bg-white rounded-xl px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A3A]">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as ProductStatus)
                    }
                    className="w-full border border-[#EAE2D6] bg-white rounded-xl px-3 py-3 text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="sold">Sold</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-[#EAE2D6] pt-4">
                <h3 className="text-sm font-semibold">Current Photo Gallery</h3>
                <p className="text-xs text-[#7A6B5D]">
                  First photo is the main image.
                </p>

                <div className="mt-3 space-y-2">
                  {editPhotos.map((url, index) => (
                    <div
                      key={`${url}-${index}`}
                      className="flex items-center gap-3 border border-[#EAE2D6] bg-white p-2.5 rounded-xl"
                    >
                      <img
                        src={url}
                        alt={`Product photo ${index + 1}`}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold">
                          Photo {index + 1}
                        </p>
                        {index === 0 && (
                          <p className="text-[10px] text-[#8C6D46]">
                            Main storefront photo
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveEditPhoto(index, -1)}
                        className="border px-2 py-1 text-xs rounded disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === editPhotos.length - 1}
                        onClick={() => moveEditPhoto(index, 1)}
                        className="border px-2 py-1 text-xs rounded disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditPhotos((c) => c.filter((_, i) => i !== index))
                        }
                        className="text-xs text-red-600 font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#EAE2D6] pt-4">
                <h3 className="text-sm font-semibold">Add More Photos</h3>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const selected = Array.from(e.target.files || []);
                    const allowed = selected.filter(
                      (file) =>
                        file.type.startsWith("image/") &&
                        file.size <= 8 * 1024 * 1024
                    );
                    setEditNewPhotos((c) => [...c, ...allowed]);
                    e.target.value = "";
                  }}
                  className="mt-2 block w-full text-xs"
                />

                {editNewPhotos.map((photo, index) => (
                  <div
                    key={`${photo.name}-${index}`}
                    className="mt-2 flex items-center justify-between border border-[#EAE2D6] bg-white p-2.5 rounded-xl text-xs"
                  >
                    <span className="truncate">{photo.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditNewPhotos((c) =>
                          c.filter((_, i) => i !== index)
                        )
                      }
                      className="text-red-600 font-semibold ml-2"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={editSaving}
                className="w-full bg-[#2B2118] py-4 text-xs tracking-[0.22em] uppercase text-[#F5F1EA] hover:bg-[#4A3E33] disabled:opacity-50 rounded-xl font-bold"
              >
                {editSaving ? "SAVING CHANGES..." : "SAVE CHANGES"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}