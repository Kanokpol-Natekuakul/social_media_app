"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MessageSquare, Trash2 } from "lucide-react";
import { toggleLikeAction, deletePostAction } from "@/app/actions";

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
  const router = useRouter();

  const isLiked = post.reactions.some((r) => r.userId === currentUserId);
  const isAuthor = currentUserId === post.authorId;

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card navigation click
    if (!currentUserId) return;

    startTransition(async () => {
      await toggleLikeAction(post.id);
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
        <img
          src={post.author.profile?.avatarUrl || ""}
          alt={post.author.profile?.displayName || post.author.username}
          className="avatar"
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
                maxWidth: "100%",
                maxHeight: "350px",
              }}
            >
              <img
                src={post.imageUrl}
                alt="Attached"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  objectFit: "cover",
                  maxHeight: "350px",
                }}
              />
            </div>
          )}
        </div>

        <div className="post-actions">
          <button
            onClick={handleLike}
            disabled={isPending}
            className={`action-btn like-btn ${isLiked ? "liked" : ""}`}
            title="ถูกใจ"
          >
            <Heart size={18} />
            <span>{post._count.reactions}</span>
          </button>
          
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
    </div>
  );
}
