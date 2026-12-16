"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export interface PlugPost {
  id: string;
  user_key: string;
  user_name: string;
  caption: string | null;
  media_url: string;
  product_slug?: string | null;
  is_featured?: boolean | null;
  created_at?: string;
}

export interface PlugComment {
  id: string;
  post_id: string;
  user_key: string;
  user_name: string;
  body: string;
  created_at?: string;
}

export interface PlugUser {
  key: string;
  name: string;
}

interface Props {
  post: PlugPost | null;
  onClose: () => void;
  currentUser: PlugUser;
  likes: { count: number; byMe: boolean };
  onToggleLike: (postId: string) => void;
  comments: PlugComment[];
  onSubmitComment: (postId: string, body: string) => void;
  isFollowing: boolean;
  onToggleFollow: (targetKey: string, targetName: string) => void;
  onShare: (post: PlugPost) => void;
  onReport: (postId: string, reason: string) => void;
}

export default function PlugPostModal({
  post,
  onClose,
  currentUser,
  likes,
  onToggleLike,
  comments,
  onSubmitComment,
  isFollowing,
  onToggleFollow,
  onShare,
  onReport,
}: Props) {
  const [draft, setDraft] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportReason, setReportReason] = useState("Inappropriate content");
  const [reported, setReported] = useState(false);

  useEffect(() => {
    if (!post) return;
    setDraft("");
    setReporting(false);
    setReported(false);
  }, [post]);

  if (!post) return null;

  const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(post.media_url);

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl grid grid-cols-1 lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Media column */}
        <div className="lg:col-span-7 bg-black flex items-center justify-center relative rounded-t-3xl lg:rounded-l-3xl lg:rounded-tr-none overflow-hidden max-h-[70vh] lg:max-h-[90vh]">
          {isVideo ? (
            <video
              src={post.media_url}
              controls
              className="w-full h-full object-contain max-h-[70vh] lg:max-h-[90vh]"
            />
          ) : (
            <img
              src={post.media_url}
              alt={post.caption || "PLUG Fit"}
              className="w-full h-full object-contain max-h-[70vh] lg:max-h-[90vh]"
            />
          )}

          {post.is_featured && (
            <span className="absolute top-3 left-3 bg-[#B7F000] text-[#1A2400] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
              ★ Featured Fit
            </span>
          )}
        </div>

        {/* Details column */}
        <div className="lg:col-span-5 flex flex-col p-5 md:p-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Link
                href={`/plug/u/${encodeURIComponent(post.user_key)}`}
                className="w-10 h-10 rounded-full bg-[#2B2118] text-[#F5F1EA] flex items-center justify-center text-xs font-bold"
              >
                {post.user_name.slice(0, 1).toUpperCase()}
              </Link>
              <div>
                <Link
                  href={`/plug/u/${encodeURIComponent(post.user_key)}`}
                  className="text-sm font-bold hover:underline"
                >
                  {post.user_name}
                </Link>
                <p className="text-[10px] text-[#2E7D32] uppercase tracking-wider font-semibold">
                  Verified Buyer
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {post.user_key !== currentUser.key && (
                <button
                  onClick={() => onToggleFollow(post.user_key, post.user_name)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    isFollowing
                      ? "bg-[#FAF7F2] border border-[#2B2118] text-[#2B2118]"
                      : "bg-[#B7F000] text-[#1A2400]"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              )}

              <button
                onClick={onClose}
                className="text-xs uppercase tracking-widest text-[#7A6B5D] hover:text-[#2B2118] px-2"
              >
                Close
              </button>
            </div>
          </div>

          {/* Caption */}
          <p className="text-sm text-[#2B2118] leading-relaxed mb-3">
            {post.caption}
          </p>

          {/* Tagged product link */}
          {post.product_slug && (
            <Link
              href={`/shop/${post.product_slug}`}
              className="inline-flex items-center gap-2 bg-[#B7F000]/25 border border-[#B7F000] text-[#1A2400] px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-widest mb-4 w-fit"
            >
              🛍 Shop this 1-of-1 piece →
            </Link>
          )}

          {/* Likes + Share + Report */}
          <div className="flex items-center justify-between border-y border-[#EAE2D6] py-3 mb-3">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onToggleLike(post.id)}
                className={`text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 ${
                  likes.byMe ? "text-[#2E7D32]" : "text-[#5A4A3A]"
                }`}
              >
                <span className="text-base">{likes.byMe ? "♥" : "♡"}</span>
                {likes.count} Likes
              </button>

              <button
                onClick={() => onShare(post)}
                className="text-xs font-bold uppercase tracking-widest text-[#5A4A3A]"
              >
                Share
              </button>
            </div>

            <button
              onClick={() => setReporting(!reporting)}
              className="text-[10px] uppercase tracking-widest text-[#8B2E2E] hover:underline"
            >
              Report
            </button>
          </div>

          {/* Report Box */}
          {reporting && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-3 space-y-2">
              {reported ? (
                <p className="text-xs text-red-700 font-semibold">
                  Thank you. This post was reported for review.
                </p>
              ) : (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-red-700">
                    Report this post
                  </p>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full border border-red-200 rounded-lg px-3 py-2 text-xs bg-white"
                  >
                    <option>Inappropriate content</option>
                    <option>Spam</option>
                    <option>Fake / not wearing KAUNJIKA</option>
                    <option>Harassment</option>
                    <option>Other</option>
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        onReport(post.id, reportReason);
                        setReported(true);
                      }}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest"
                    >
                      Submit Report
                    </button>
                    <button
                      onClick={() => setReporting(false)}
                      className="text-xs uppercase tracking-widest text-[#7A6B5D] px-3"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Comments */}
          <div className="flex-1 overflow-y-auto space-y-2.5 mb-3 min-h-[120px]">
            <p className="text-[10px] uppercase tracking-widest text-[#7A6B5D] font-bold">
              Comments ({comments.length})
            </p>

            {comments.length === 0 ? (
              <p className="text-xs text-[#7A6B5D]">
                No comments yet. Be the first to comment.
              </p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="bg-[#FAF7F2] rounded-xl px-3 py-2">
                  <p className="text-[11px] font-bold text-[#2B2118]">
                    {c.user_name}
                  </p>
                  <p className="text-xs text-[#5A4A3A]">{c.body}</p>
                </div>
              ))
            )}
          </div>

          {/* Add comment */}
          <div className="flex gap-2 pt-2 border-t border-[#EAE2D6]">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 border border-[#EAE2D6] rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#2B2118]"
              onKeyDown={(e) => {
                if (e.key === "Enter" && draft.trim()) {
                  onSubmitComment(post.id, draft.trim());
                  setDraft("");
                }
              }}
            />
            <button
              onClick={() => {
                if (!draft.trim()) return;
                onSubmitComment(post.id, draft.trim());
                setDraft("");
              }}
              className="bg-[#2B2118] text-[#F5F1EA] px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}