"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";
import { PlugPost } from "@/components/PlugPostModal";

export default function PlugUserProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const params = useParams();
  const rawKey = decodeURIComponent(String(params?.userKey || ""));

  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("PLUG Member");
  const [posts, setPosts] = useState<PlugPost[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    async function load() {
      if (!rawKey) return;
      setLoading(true);

      try {
        // Try profile if key starts with u:
        if (rawKey.startsWith("u:")) {
          const uid = rawKey.replace("u:", "");
          const { data: prof } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", uid)
            .maybeSingle();
          if (prof?.full_name) setUserName(prof.full_name);
        }

        const { data: userPosts } = await supabase
          .from("plug_posts")
          .select("*")
          .eq("user_key", rawKey)
          .order("created_at", { ascending: false });

        if (userPosts && userPosts.length > 0) {
          setPosts(userPosts as PlugPost[]);
          setUserName(userPosts[0].user_name || "PLUG Member");
        }

        const { count: followers } = await supabase
          .from("plug_follows")
          .select("*", { count: "exact", head: true })
          .eq("following_key", rawKey);

        const { count: following } = await supabase
          .from("plug_follows")
          .select("*", { count: "exact", head: true })
          .eq("follower_key", rawKey);

        setFollowersCount(followers || 0);
        setFollowingCount(following || 0);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [rawKey, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
        <Navbar />
        <div className="pt-40 text-center text-sm text-[#7A6B5D]">
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B2118]">
      <Navbar />

      <section className="bg-gradient-to-br from-[#4A3E33] via-[#382E25] to-[#261F19] text-[#F5F1EA] pt-32 pb-14 px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[#B7F000] text-[#1A2400] mx-auto flex items-center justify-center text-xl font-bold mb-3">
          {userName.slice(0, 1).toUpperCase()}
        </div>
        <h1 className="font-serif-luxury text-3xl md:text-4xl font-semibold">
          {userName}
        </h1>
        <p className="text-[11px] text-[#B7F000] uppercase tracking-widest font-bold mt-1">
          Verified KAUNJIKA Buyer
        </p>

        <div className="flex justify-center gap-8 mt-5 text-xs">
          <div>
            <p className="font-bold text-lg">{posts.length}</p>
            <p className="text-[10px] uppercase tracking-widest text-[#F5F1EA]/70">
              Fits
            </p>
          </div>
          <div>
            <p className="font-bold text-lg">{followersCount}</p>
            <p className="text-[10px] uppercase tracking-widest text-[#F5F1EA]/70">
              Followers
            </p>
          </div>
          <div>
            <p className="font-bold text-lg">{followingCount}</p>
            <p className="text-[10px] uppercase tracking-widest text-[#F5F1EA]/70">
              Following
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        {posts.length === 0 ? (
          <div className="text-center py-16 text-sm text-[#7A6B5D]">
            No fits posted yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/plug#${post.id}`}
                className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#F5F1EA] border border-[#EAE2D6]"
              >
                <img
                  src={post.media_url}
                  alt={post.caption || "Fit"}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}