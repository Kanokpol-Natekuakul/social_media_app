"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, MessageSquare, Trash2, Bookmark, X, Loader2, Share2 } from "lucide-react";
import { toggleLikeAction, deletePostAction, toggleBookmarkAction, getPostLikesAction } from "@/app/actions";
import FollowButton from "./FollowButton";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    imageUrl?: string | null;
    createdAt: Date;
    authorId: string;
    author: {
      id: string;
      username: string;
      profile: {
        displayName: string;
        avatarUrl: string;
      } | null;
    };
    _count: {
      reactions: number;
      comments: number;
    };
    reactions: { userId: string }[];
    bookmarks?: { userId: string }[];
  };
  currentUserId?: string;
}

const renderContentWithHashtags = (content: string) => {
  if (!content) return null;
  const regex = /(#[a-zA-Z0-9_\u0E00-\u0E7F]+)/g;
  const parts = content.split(regex);
  return parts.map((part, i) => {
    if (part.startsWith("#")) {
      const tagName = part.slice(1);
      return (
        <Link
          key={i}
          href={`/hashtag/${tagName}`}
          style={{ color: "var(--accent-color)", fontWeight: 600, textDecoration: "none" }}
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </Link>
      );
    }
    return part;
  });
};

export default function PostCard({ post, currentUserId }: PostCardProps) {
  const [isPending, startTransition] = useTransition();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [likesUsers, setLikesUsers] = useState<any[]>([]);
  const [loadingLikes, setLoadingLikes] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const router = useRouter();

  const isLiked = post.reactions.some((r) => r.userId === currentUserId);
  const isBookmarked = post.bookmarks?.some((b) => b.userId === currentUserId);
  const isAuthor = currentUserId === post.authorId;

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card navigation click
    if (!currentUserId) return;

    startTransition(async () => {
      await toggleLikeAction(post.id);
    });
  };

  const handleShowLikes = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card navigation click
    if (post._count.reactions === 0) return;

    setShowLikesModal(true);
    setLoadingLikes(true);
    startTransition(async () => {
      const res = await getPostLikesAction(post.id);
      setLoadingLikes(false);
      if (res?.success && res.users) {
        setLikesUsers(res.users);
      } else if (res?.error) {
        alert(res.error);
        setShowLikesModal(false);
      }
    });
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card navigation click
    if (!currentUserId) return;

    startTransition(async () => {
      await toggleBookmarkAction(post.id);
    });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card navigation click
    
    const postUrl = `${window.location.origin}/post/${post.id}`;
    navigator.clipboard.writeText(postUrl).then(() => {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    }).catch(err => {
      console.error("Failed to copy link:", err);
    });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card navigation click
    setShowConfirmDelete(true);
  };

  const handleConfirmDelete = () => {
    startTransition(async () => {
      const res = await deletePostAction(post.id);
      if (res?.error) {
        alert(res.error);
      } else {
        setShowConfirmDelete(false);
      }
    });
  };

  const handlePostClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Do not trigger post navigation if the user clicked a nested link (like user profile or hashtag)
    // or if they clicked a button (like Heart), or are selecting text
    if (
      target.closest("a") ||
      target.closest("button") ||
      window.getSelection()?.toString()
    ) {
      return;
    }
    router.push(`/post/${post.id}`);
  };

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div
      className="post-card glass-card"
      onClick={handlePostClick}
      style={{ cursor: "pointer" }}
    >
      <Link href={`/profile/${post.author.username}`} onClick={(e) => e.stopPropagation()}>
        <Image
          src={post.author.profile?.avatarUrl || ""}
          alt={post.author.profile?.displayName || post.author.username}
          className="avatar"
          width={48}
          height={48}
          unoptimized
        />
      </Link>
      
      <div className="post-main">
        <div className="post-header">
          <div className="post-author-info">
            <Link
              href={`/profile/${post.author.username}`}
              className="author-name"
              onClick={(e) => e.stopPropagation()}
            >
              {post.author.profile?.displayName || post.author.username}
            </Link>
            <span className="author-username">@{post.author.username}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span className="post-time">{formatDate(post.createdAt)}</span>
            {isAuthor && (
              <button
                onClick={handleDelete}
                className="btn-icon"
                style={{ color: "var(--danger-color)", padding: "4px" }}
                title="ลบโพสต์"
                disabled={isPending}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <div>
          {post.content && <div className="post-content">{renderContentWithHashtags(post.content)}</div>}
          {post.imageUrl && (
            <div
              style={{
                marginTop: "12px",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                border: "1px solid var(--border-color)",
                width: "100%",
                height: "280px",
                position: "relative",
              }}
            >
              <Image
                src={post.imageUrl}
                alt="Attached"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                style={{
                  objectFit: "cover",
                }}
                unoptimized
              />
            </div>
          )}
        </div>

        <div className="post-actions" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
              <button
                onClick={handleLike}
                disabled={isPending}
                className={`action-btn like-btn ${isLiked ? "liked" : ""}`}
                title="ถูกใจ"
                style={{ paddingRight: "4px" }}
              >
                <Heart size={18} />
              </button>
              <button
                onClick={handleShowLikes}
                disabled={isPending}
                style={{
                  background: "transparent",
                  border: "none",
                  color: isLiked ? "#ec4899" : "var(--text-muted)",
                  cursor: post._count.reactions > 0 ? "pointer" : "default",
                  fontSize: "0.9rem",
                  padding: "4px 8px 4px 0",
                  fontWeight: 600,
                  transition: "var(--transition-smooth)",
                  display: "flex",
                  alignItems: "center",
                }}
                title={post._count.reactions > 0 ? "ดูคนถูกใจ" : "ยังไม่มีคนถูกใจ"}
                onMouseOver={(e) => {
                  if (post._count.reactions > 0) e.currentTarget.style.textDecoration = "underline";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.textDecoration = "none";
                }}
              >
                {post._count.reactions}
              </button>
            </div>
            
            <Link
              href={`/post/${post.id}`}
              className="action-btn"
              title="ความคิดเห็น"
              style={{ textDecoration: "none" }}
              onClick={(e) => e.stopPropagation()}
            >
              <MessageSquare size={18} />
              <span>{post._count.comments}</span>
            </Link>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleShare}
              className="action-btn"
              title="แชร์ลิงก์โพสต์"
              style={{ padding: "4px" }}
            >
              <Share2 size={18} />
            </button>
            
            <button
              onClick={handleBookmark}
              disabled={isPending}
              className={`action-btn bookmark-btn ${isBookmarked ? "bookmarked" : ""}`}
              title={isBookmarked ? "เลิกบันทึก" : "บันทึกโพสต์"}
              style={{ padding: "4px" }}
            >
              <Bookmark size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Premium Confirm Delete Modal */}
      {showConfirmDelete && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(5, 4, 10, 0.8)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
            padding: "16px",
          }}
          onClick={(e) => {
            e.stopPropagation(); // Prevent card click
          }}
        >
          <div
            className="glass-card"
            style={{
              width: "100%",
              maxWidth: "400px",
              padding: "28px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              textAlign: "center",
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", color: "var(--danger-color)" }}>
              <div style={{ padding: "12px", borderRadius: "50%", background: "var(--danger-bg)", display: "flex" }}>
                <Trash2 size={32} />
              </div>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>ลบโพสต์อย่างถาวร?</h3>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
                คุณแน่ใจหรือไม่ว่าต้องการลบโพสต์นี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้ และรีแอคชันพร้อมความคิดเห็นทั้งหมดจะถูกลบไปด้วย
              </p>
            </div>

            <div style={{ display: "flex", gap: "12px", width: "100%" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowConfirmDelete(false);
                }}
                style={{ flex: 1, padding: "10px 16px", borderRadius: "10px" }}
                disabled={isPending}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleConfirmDelete();
                }}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  borderRadius: "10px",
                  background: "var(--danger-color)",
                  boxShadow: "0 4px 15px rgba(239, 68, 68, 0.3)",
                }}
                disabled={isPending}
              >
                {isPending ? "กำลังลบ..." : "ใช่, ลบเลย"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Likes List Modal */}
      {showLikesModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(5, 4, 10, 0.8)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
            padding: "16px",
          }}
          onClick={(e) => {
            e.stopPropagation();
            setShowLikesModal(false);
          }}
        >
          <div
            className="glass-card"
            style={{
              width: "100%",
              maxWidth: "420px",
              maxHeight: "80vh",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
              border: "1px solid var(--border-color)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>ผู้ที่ถูกใจโพสต์นี้</h3>
              <button
                onClick={() => setShowLikesModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* List */}
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px", paddingRight: "4px" }}>
              {loadingLikes ? (
                <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
                  <Loader2 className="spinner" size={24} style={{ color: "var(--accent-color)" }} />
                </div>
              ) : likesUsers.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem", padding: "20px 0" }}>ยังไม่มีผู้ถูกใจโพสต์นี้</p>
              ) : (
                likesUsers.map((user) => (
                  <div key={user.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <Link href={`/profile/${user.username}`} onClick={() => setShowLikesModal(false)}>
                        <Image
                          src={user.avatarUrl}
                          alt={user.displayName}
                          className="avatar avatar-sm"
                          style={{ border: "1px solid var(--border-color)" }}
                          width={36}
                          height={36}
                          unoptimized
                        />
                      </Link>
                      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                        <Link
                          href={`/profile/${user.username}`}
                          onClick={() => setShowLikesModal(false)}
                          className="author-name"
                          style={{ fontSize: "0.9rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", textDecoration: "none" }}
                        >
                          {user.displayName}
                        </Link>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          @{user.username}
                        </span>
                      </div>
                    </div>

                    {!user.isSelf && (
                      <FollowButton userId={user.id} isFollowing={user.isFollowing} />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {/* Toast Notification */}
      {showToast && (
        <div
          style={{
            position: "fixed",
            bottom: "var(--floating-bottom)",
            right: "24px",
            background: "var(--accent-gradient)",
            border: "1px solid rgba(255,255,255,0.15)",
            boxShadow: "0 8px 32px rgba(124, 58, 237, 0.4), 0 0 15px var(--accent-color)",
            padding: "12px 24px",
            borderRadius: "50px",
            color: "#ffffff",
            fontSize: "0.9rem",
            fontWeight: 600,
            zIndex: 3000,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            animation: "slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
          }}
        >
          <style>{`
            @keyframes slideIn {
              from {
                transform: translateY(100px) scale(0.9);
                opacity: 0;
              }
              to {
                transform: translateY(0) scale(1);
                opacity: 1;
              }
            }
          `}</style>
          <span>🛸 คัดลอกพิกัดลิงก์โพสต์เรียบร้อย!</span>
        </div>
      )}
    </div>
  );
}
