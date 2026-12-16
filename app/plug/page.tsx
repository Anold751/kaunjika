"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PlugPostModal, {
  PlugComment,
  PlugPost,
  PlugUser,
} from "@/components/PlugPostModal";
import { createClient } from "@/lib/supabase/client";

interface PlugNotification {
  id: string;
  user_key: string;
  actor_key: string;
  actor_name: string;
  type: "like" | "comment" | "follow";
  post_id?: string | null;
  comment_body?: string | null;
  is_read?: boolean;
  created_at?: string;
}

const DEMO_POSTS: PlugPost[] = [
  {
    id: "demo-p1",
    user_key: "demo-u1",
    user_name: "Chikondi M.",
    caption: "Wool coat + vintage denim from KAUNJIKA. 1 of 1.",
    media_url:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-p2",
    user_key: "demo-u2",
    user_name: "Tadala K.",
    caption: "Street couture drop. Fits perfectly.",
    media_url:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
    created_at: new Date().toISOString(),
  },
];

function getOrCreateLocalUser(): PlugUser {
  try {
    const saved = JSON.parse(localStorage.getItem("kaunjika_plug_user") || "null");
    if (saved?.key) return saved;
  } catch {}
  const user: PlugUser = {
    key: `u-local-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
    name: "Guest",
  };
  try {
    localStorage.setItem("kaunjika_plug_user", JSON.stringify(user));
  } catch {}
  return user;
}

export default function PlugPage() {
  const supabase = useMemo(() => createClient(), []);

  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [user, setUser] = useState<PlugUser>({ key: "", name: "" });

  const [posts, setPosts] = useState<PlugPost[]>(DEMO_POSTS);
  const [likes, setLikes] = useState<{
    [postId: string]: { count: number; byMe: boolean };
  }>({});
  const [comments, setComments] = useState<{ [postId: string]: PlugComment[] }>(
    {}
  );
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [tab, setTab] = useState<"foryou" | "following" | "mine">("foryou");

  // Create Post Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [productSlug, setProductSlug] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  const [activePost, setActivePost] = useState<PlugPost | null>(null);

  const [notifications, setNotifications] = useState<PlugNotification[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const localUser = getOrCreateLocalUser();

    async function init() {
      let activeUser: PlugUser = localUser;
      let authId: string | null = null;

      try {
        const { data: authData } = await supabase.auth.getUser();
        const u = authData?.user || null;

        if (u) {
          authId = u.id;
          setAuthUserId(u.id);
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", u.id)
            .maybeSingle();

          activeUser = {
            key: `u:${u.id}`,
            name:
              profile?.full_name ||
              u.user_metadata?.full_name ||
              u.email?.split("@")[0] ||
              "PLUG Member",
          };
        }
      } catch {}

      setUser(activeUser);

      try {
        if (localStorage.getItem("kaunjika_plug_unlocked") === "true") {
          setUnlocked(true);
        }

        if (authId) {
          const { data: myOrders } = await supabase
            .from("orders")
            .select("id,status")
            .eq("user_id", authId)
            .in("status", ["paid", "processing", "shipped", "delivered"])
            .limit(1);

          if (myOrders && myOrders.length > 0) {
            setUnlocked(true);
            localStorage.setItem("kaunjika_plug_unlocked", "true");
          }
        }

        const lastPhone = localStorage.getItem("kaunjika_last_phone");
        if (lastPhone) {
          try {
            const { data: orders } = await supabase
              .from("orders")
              .select("id,status")
              .or(`phone.eq.${lastPhone},whatsapp_phone.eq.${lastPhone}`)
              .in("status", ["paid", "processing", "shipped", "delivered"])
              .limit(1);
            if (orders && orders.length > 0) {
              setUnlocked(true);
              localStorage.setItem("kaunjika_plug_unlocked", "true");
            }
          } catch {}
        }

        // Posts
        try {
          const { data: feed } = await supabase
            .from("plug_posts")
            .select("*")
            .order("is_featured", { ascending: false })
            .order("created_at", { ascending: false })
            .limit(60);
          if (feed && feed.length > 0) setPosts(feed as PlugPost[]);
        } catch {}

        // Likes
        try {
          const { data: likeRows } = await supabase
            .from("plug_likes")
            .select("*");
          const map: { [postId: string]: { count: number; byMe: boolean } } = {};
          (likeRows || []).forEach((row: any) => {
            if (!map[row.post_id]) map[row.post_id] = { count: 0, byMe: false };
            map[row.post_id].count += 1;
            if (row.user_key === activeUser.key) map[row.post_id].byMe = true;
          });
          setLikes(map);
        } catch {}

        // Comments
        try {
          const { data: commentRows } = await supabase
            .from("plug_comments")
            .select("*")
            .order("created_at", { ascending: true });
          const map: { [postId: string]: PlugComment[] } = {};
          (commentRows || []).forEach((c: any) => {
            if (!map[c.post_id]) map[c.post_id] = [];
            map[c.post_id].push(c);
          });
          setComments(map);
        } catch {}

        // Follows
        try {
          const { data: followRows } = await supabase
            .from("plug_follows")
            .select("*")
            .eq("follower_key", activeUser.key);
          const set = new Set<string>();
          (followRows || []).forEach((f: any) => set.add(f.following_key));
          setFollowing(set);
        } catch {}

        // Notifications
        try {
          const { data: notifs } = await supabase
            .from("plug_notifications")
            .select("*")
            .eq("user_key", activeUser.key)
            .order("created_at", { ascending: false })
            .limit(20);
          if (notifs) setNotifications(notifs as PlugNotification[]);
        } catch {}
      } finally {
        setChecking(false);
      }
    }
    init();
  }, [supabase]);

  const pushNotification = async (payload: {
    user_key: string;
    actor_key: string;
    actor_name: string;
    type: "like" | "comment" | "follow";
    post_id?: string;
    comment_body?: string;
  }) => {
    try {
      await supabase.from("plug_notifications").insert([payload]);
    } catch {}
  };

  const saveName = (name: string) => {
    const updated = { ...user, name: name || "Guest" };
    setUser(updated);
    try {
      localStorage.setItem("kaunjika_plug_user", JSON.stringify(updated));
    } catch {}
  };

  const handleFileSelect = (selected: File | null) => {
    setFile(selected);
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
      setFilePreview(null);
    }
    if (selected && selected.type.startsWith("image/")) {
      setFilePreview(URL.createObjectURL(selected));
    }
  };

  const resetCreateForm = () => {
    setCaption("");
    setMediaUrl("");
    setProductSlug("");
    handleFileSelect(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    resetCreateForm();
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !file && !mediaUrl.trim()) {
      window.alert("Add a caption, photo, or video first.");
      return;
    }
    setPosting(true);

    let finalMedia = mediaUrl.trim();

    try {
      if (file) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.key.replace(/[:]/g, "_")}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("plug-media")
          .upload(path, file, { upsert: true });

        if (uploadError) {
          window.alert(
            "Upload failed. Make sure the public bucket 'plug-media' exists in Supabase Storage, or paste a media URL."
          );
          setPosting(false);
          return;
        }
        const { data: publicUrlData } = supabase.storage
          .from("plug-media")
          .getPublicUrl(path);
        finalMedia = publicUrlData.publicUrl;
      }

      if (!finalMedia) {
        window.alert("Please upload a photo/video or paste a media URL.");
        setPosting(false);
        return;
      }

      const newPostPayload: any = {
        user_key: user.key,
        user_name: user.name || "PLUG Member",
        caption: caption.trim(),
        media_url: finalMedia,
        product_slug: productSlug.trim() || null,
      };

      if (authUserId) newPostPayload.user_id = authUserId;

      let inserted: any = null;
      try {
        const { data } = await supabase
          .from("plug_posts")
          .insert([newPostPayload])
          .select("*")
          .single();
        inserted = data;
      } catch {}

      const localPost: PlugPost = {
        id: inserted?.id || `local-${Date.now()}`,
        user_key: user.key,
        user_name: user.name || "PLUG Member",
        caption: caption.trim(),
        media_url: finalMedia,
        product_slug: productSlug.trim() || null,
        created_at: new Date().toISOString(),
      };

      setPosts([localPost, ...posts]);
      closeCreateModal();
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (postId: string) => {
    const current = likes[postId] || { count: 0, byMe: false };
    const post = posts.find((p) => p.id === postId);

    if (current.byMe) {
      setLikes({
        ...likes,
        [postId]: { count: Math.max(0, current.count - 1), byMe: false },
      });
      try {
        await supabase
          .from("plug_likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_key", user.key);
      } catch {}
    } else {
      setLikes({ ...likes, [postId]: { count: current.count + 1, byMe: true } });
      try {
        const payload: any = { post_id: postId, user_key: user.key };
        if (authUserId) payload.user_id = authUserId;
        await supabase.from("plug_likes").insert([payload]);

        if (post && post.user_key !== user.key) {
          await pushNotification({
            user_key: post.user_key,
            actor_key: user.key,
            actor_name: user.name || "PLUG Member",
            type: "like",
            post_id: post.id,
          });
        }
      } catch {}
    }
  };

  const submitComment = async (postId: string, body: string) => {
    if (!body.trim()) return;
    const post = posts.find((p) => p.id === postId);

    const newComment: PlugComment = {
      id: `local-c-${Date.now()}`,
      post_id: postId,
      user_key: user.key,
      user_name: user.name || "PLUG Member",
      body: body.trim(),
      created_at: new Date().toISOString(),
    };

    setComments({
      ...comments,
      [postId]: [...(comments[postId] || []), newComment],
    });

    try {
      const payload: any = {
        post_id: postId,
        user_key: user.key,
        user_name: user.name || "PLUG Member",
        body: body.trim(),
      };
      if (authUserId) payload.user_id = authUserId;

      const { data } = await supabase
        .from("plug_comments")
        .insert([payload])
        .select("*")
        .single();

      if (data) {
        setComments((prev) => {
          const list = prev[postId] || [];
          return {
            ...prev,
            [postId]: list.map((c) =>
              c.id === newComment.id ? (data as PlugComment) : c
            ),
          };
        });
      }

      if (post && post.user_key !== user.key) {
        await pushNotification({
          user_key: post.user_key,
          actor_key: user.key,
          actor_name: user.name || "PLUG Member",
          type: "comment",
          post_id: post.id,
          comment_body: body.trim(),
        });
      }
    } catch {}
  };

  const toggleFollow = async (targetKey: string, targetName: string) => {
    if (!targetKey || targetKey === user.key) return;
    const isFollowing = following.has(targetKey);
    const next = new Set(following);

    if (isFollowing) {
      next.delete(targetKey);
      setFollowing(next);
      try {
        await supabase
          .from("plug_follows")
          .delete()
          .eq("follower_key", user.key)
          .eq("following_key", targetKey);
      } catch {}
    } else {
      next.add(targetKey);
      setFollowing(next);
      try {
        const payload: any = {
          follower_key: user.key,
          following_key: targetKey,
          following_name: targetName,
        };
        if (authUserId) payload.follower_user_id = authUserId;
        await supabase.from("plug_follows").insert([payload]);

        await pushNotification({
          user_key: targetKey,
          actor_key: user.key,
          actor_name: user.name || "PLUG Member",
          type: "follow",
        });
      } catch {}
    }
  };

  const sharePost = (post: PlugPost) => {
    const url = `${window.location.origin}/plug#${post.id}`;
    const text = `${post.user_name} on KAUNJIKA PLUG: ${post.caption || "Check this fit"} ${url}`;
    const wa = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(wa, "_blank");
  };

  const reportPost = async (postId: string, reason: string) => {
    try {
      await supabase.from("plug_reports").insert([
        {
          post_id: postId,
          reporter_key: user.key,
          reason,
        },
      ]);
    } catch {}
  };

  const markNotifsRead = async () => {
    setShowNotifs(!showNotifs);
    if (!showNotifs && notifications.some((n) => !n.is_read)) {
      try {
        await supabase
          .from("plug_notifications")
          .update({ is_read: true })
          .eq("user_key", user.key);
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      } catch {}
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const filteredPosts = posts.filter((p) => {
    if (tab === "mine") return p.user_key === user.key;
    if (tab === "following")
      return following.has(p.user_key) || p.user_key === user.key;
    return true;
  });

  if (checking) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
        <Navbar />
        <div className="pt-40 text-center text-sm text-[#7A6B5D]">
          Checking PLUG access...
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#241D18] text-[#F5F1EA] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-6 pt-28 pb-16 text-center">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B7F000]/20 border border-[#B7F000] text-[#B7F000] text-[10px] tracking-[0.25em] uppercase font-bold mb-6">
              <span className="w-2 h-2 rounded-full bg-[#B7F000] animate-pulse" />
              Members Only
            </span>
            <h1 className="font-serif-luxury text-4xl md:text-6xl font-semibold mb-4">
              The <span className="text-[#B7F000]">PLUG</span>
            </h1>
            <p className="text-sm text-[#F5F1EA]/70 leading-relaxed mb-8">
              Complete any purchase or paid shoot rental to unlock The PLUG. Post your fits, follow buyers, like, and comment.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/shop"
                className="bg-[#B7F000] text-[#1A2400] px-8 py-4 text-xs tracking-[0.2em] uppercase font-bold"
              >
                Shop &amp; Unlock
              </Link>
              {authUserId ? (
                <Link
                  href="/account"
                  className="border border-white/25 text-[#F5F1EA]/75 px-6 py-4 text-xs tracking-[0.2em] uppercase"
                >
                  My Account
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="border border-white/25 text-[#F5F1EA]/75 px-6 py-4 text-xs tracking-[0.2em] uppercase"
                >
                  Sign In / Sign Up
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118] pb-24">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center relative">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B7F000] text-[#1A2400] text-[10px] tracking-[0.2em] uppercase font-bold mb-3">
          Verified Buyer Community
        </span>
        <h1 className="font-serif-luxury text-4xl md:text-5xl font-semibold mb-2">
          The <span className="text-[#B7F000]">PLUG</span> Trends
        </h1>
        <p className="text-sm text-[#F5F1EA]/75">
          Share your 1-of-1 fits. Like, comment, follow, and connect.
        </p>

        {/* Main Camera / Plus Post Button in Header */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2.5 bg-[#B7F000] text-[#1A2400] px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:brightness-110 transition-all shadow-lg"
          >
            {/* Camera + Plus Icon */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Post Your Fit
            <span className="bg-[#1A2400] text-[#B7F000] w-5 h-5 rounded-full flex items-center justify-center text-sm leading-none">
              +
            </span>
          </button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        {/* Member bar + Notifications + Tabs */}
        <div className="bg-white rounded-2xl border border-[#EAE2D6] p-4 mb-6 flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <span className="font-bold uppercase tracking-widest text-[#7A6B5D]">
              Your PLUG name:
            </span>
            <input
              value={user.name}
              onChange={(e) => saveName(e.target.value)}
              className="border border-[#EAE2D6] rounded-lg px-3 py-1.5 text-sm"
            />
            <span className="text-[10px] text-[#2E7D32] font-bold uppercase">
              {authUserId ? "Verified Account" : "Verified Buyer"}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={markNotifsRead}
                className="relative px-3 py-2 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-[11px] font-bold uppercase tracking-widest"
              >
                🔔 Notifications
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-72 max-h-80 overflow-y-auto bg-white border border-[#EAE2D6] rounded-2xl shadow-xl p-3 z-40 space-y-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-[#7A6B5D]">
                    Recent Activity
                  </p>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#7A6B5D]">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`text-xs p-2.5 rounded-xl ${
                          n.is_read ? "bg-[#FAF7F2]" : "bg-[#B7F000]/20"
                        }`}
                      >
                        <p className="text-[#2B2118]">
                          <strong>{n.actor_name}</strong>{" "}
                          {n.type === "like"
                            ? "liked your fit"
                            : n.type === "comment"
                            ? `commented: “${n.comment_body || ""}”`
                            : "started following you"}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
              {(["foryou", "following", "mine"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-bold ${
                    tab === t
                      ? "bg-[#2B2118] text-[#F5F1EA]"
                      : "bg-[#FAF7F2] text-[#5A4A3A] border border-[#EAE2D6]"
                  }`}
                >
                  {t === "foryou"
                    ? "For You"
                    : t === "following"
                    ? "Following"
                    : "My Fits"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feed */}
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm text-[#7A6B5D] mb-4">
              No fits in this tab yet.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 bg-[#2B2118] text-[#F5F1EA] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest"
            >
              📷 Post the First Fit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPosts.map((post) => {
              const likeState = likes[post.id] || { count: 0, byMe: false };
              const postComments = comments[post.id] || [];
              const isFollowing = following.has(post.user_key);
              const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(post.media_url);

              return (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl border border-[#EAE2D6] overflow-hidden shadow-sm group flex flex-col"
                >
                  {/* Media click opens modal */}
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="relative aspect-[4/5] bg-[#F5F1EA] overflow-hidden block w-full text-left"
                  >
                    {isVideo ? (
                      <video
                        src={post.media_url}
                        muted
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={post.media_url}
                        alt={post.caption || "PLUG Fit"}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}

                    {post.is_featured && (
                      <span className="absolute top-3 left-3 bg-[#B7F000] text-[#1A2400] text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
                        ★ Featured
                      </span>
                    )}

                    {post.product_slug && (
                      <span className="absolute bottom-3 left-3 bg-[#2B2118]/85 text-[#F5F1EA] text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
                        🛍 Tagged Piece
                      </span>
                    )}
                  </button>

                  {/* Card footer */}
                  <div className="p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/plug/u/${encodeURIComponent(post.user_key)}`}
                        className="flex items-center gap-2"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#2B2118] text-[#F5F1EA] flex items-center justify-center text-[11px] font-bold">
                          {post.user_name.slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold hover:underline">
                            {post.user_name}
                          </p>
                          <p className="text-[9px] text-[#2E7D32] uppercase tracking-wider font-semibold">
                            Verified Buyer
                          </p>
                        </div>
                      </Link>

                      {post.user_key !== user.key && (
                        <button
                          onClick={() =>
                            toggleFollow(post.user_key, post.user_name)
                          }
                          className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                            isFollowing
                              ? "bg-[#FAF7F2] border border-[#2B2118] text-[#2B2118]"
                              : "bg-[#B7F000] text-[#1A2400]"
                          }`}
                        >
                          {isFollowing ? "Following" : "Follow"}
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-[#2B2118] line-clamp-2">
                      {post.caption}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleLike(post.id)}
                          className={`text-xs font-bold uppercase tracking-widest flex items-center gap-1 ${
                            likeState.byMe ? "text-[#2E7D32]" : "text-[#5A4A3A]"
                          }`}
                        >
                          {likeState.byMe ? "♥" : "♡"} {likeState.count}
                        </button>

                        <button
                          onClick={() => setActivePost(post)}
                          className="text-xs font-bold uppercase tracking-widest text-[#5A4A3A]"
                        >
                          💬 {postComments.length}
                        </button>
                      </div>

                      <button
                        onClick={() => setActivePost(post)}
                        className="text-[10px] font-bold uppercase tracking-widest text-[#8C6D46]"
                      >
                        Open →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FLOATING CAMERA / PLUS BUTTON (Mobile + Desktop) */}
      <button
        onClick={() => setShowCreateModal(true)}
        aria-label="Post Your Fit"
        title="Post Your Fit"
        className="fixed bottom-6 right-6 z-40 bg-[#B7F000] text-[#1A2400] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform border-2 border-[#1A2400]/10"
      >
        {/* Camera + Plus icon */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        <span className="absolute -top-1 -right-1 bg-[#2B2118] text-[#B7F000] w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shadow">
          +
        </span>
      </button>

      {/* ================= CREATE POST MODAL ================= */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeCreateModal}
        >
          <div
            className="bg-[#FAF7F2] rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeCreateModal}
              className="absolute top-4 right-5 text-xs uppercase tracking-widest text-[#7A6B5D] hover:text-[#2B2118]"
            >
              Close ✕
            </button>

            <p className="text-[10px] tracking-[0.3em] uppercase text-[#8C6D46] mb-1">
              THE PLUG
            </p>
            <h2 className="font-serif-luxury text-3xl font-semibold text-[#2B2118] mb-1">
              Post Your Fit
            </h2>
            <p className="text-xs text-[#7A6B5D] mb-5">
              Share a photo or video styling your KAUNJIKA 1-of-1 piece.
            </p>

            <form onSubmit={handleCreatePost} className="space-y-4">
              {/* Caption */}
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] font-semibold mb-1.5">
                  Caption *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Styled my vintage blazer for the shoot 🔥"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              {/* Photo / Video Upload with Camera Icon */}
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] font-semibold mb-1.5">
                  Photo or Video *
                </label>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#C9B18C] bg-white rounded-2xl p-6 text-center cursor-pointer hover:border-[#2B2118] transition-colors">
                  {filePreview ? (
                    <img
                      src={filePreview}
                      alt="Preview"
                      className="max-h-52 rounded-xl object-cover mb-2"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#B7F000] text-[#1A2400] flex items-center justify-center mb-2">
                      <svg
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                    </div>
                  )}

                  <span className="text-xs font-bold uppercase tracking-widest text-[#2B2118]">
                    {file ? file.name : "Tap to choose photo or video"}
                  </span>
                  <span className="text-[10px] text-[#7A6B5D] mt-1">
                    Uploads directly to KAUNJIKA PLUG
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={(e) =>
                      handleFileSelect(e.target.files?.[0] || null)
                    }
                    className="hidden"
                  />
                </label>
              </div>

              {/* URL fallback */}
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] font-semibold mb-1.5">
                  Or Paste Image / Video URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              {/* Optional tagged product */}
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-[#5A4A3A] font-semibold mb-1.5">
                  Tag Product Slug (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. sculpted-wool-coat"
                  value={productSlug}
                  onChange={(e) => setProductSlug(e.target.value)}
                  className="w-full border border-[#EAE2D6] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[#2B2118]"
                />
              </div>

              <button
                type="submit"
                disabled={posting}
                className="w-full bg-[#B7F000] text-[#1A2400] py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.22em] hover:brightness-105 transition-all disabled:opacity-50"
              >
                {posting ? "Publishing Fit..." : "Publish to The PLUG"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Post Detail Modal */}
      <PlugPostModal
        post={activePost}
        onClose={() => setActivePost(null)}
        currentUser={user}
        likes={
          activePost
            ? likes[activePost.id] || { count: 0, byMe: false }
            : { count: 0, byMe: false }
        }
        onToggleLike={toggleLike}
        comments={activePost ? comments[activePost.id] || [] : []}
        onSubmitComment={submitComment}
        isFollowing={
          activePost ? following.has(activePost.user_key) : false
        }
        onToggleFollow={toggleFollow}
        onShare={sharePost}
        onReport={reportPost}
      />
    </div>
  );
}