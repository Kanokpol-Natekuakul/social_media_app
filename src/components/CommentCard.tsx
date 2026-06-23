"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageSquare, CornerDownRight, Trash2 } from "lucide-react";
import CreateComment from "./CreateComment";
import { deleteCommentAction } from "@/app/actions";

interface Author {
  id: string;
  username: string;
  profile: {
    displayName: string;
    avatarUrl: string;
  } | null;
}

interface CommentType {
  id: string;
  content: string;
  createdAt: Date | string;
  author: Author;
}

interface CommentCardProps {
  comment: CommentType;
  postId: string;
  currentUserId: string;
  postAuthorId: string;
  currentUserAvatarUrl: string;
  replies?: CommentType[];
  isReply?: boolean;
}

export default function CommentCard({
  comment,
  postId,
  currentUserId,
  postAuthorId,
  currentUserAvatarUrl,
  replies = [],
  isReply = false
}: CommentCardProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isCommentAuthor = comment.author.id === currentUserId;
  const isPostAuthor = postAuthorId === currentUserId;
  const canDelete = isCommentAuthor || isPostAuthor;

  const handleDeleteComment = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirmDelete(true);
  };

  const handleConfirmDelete = () => {
    startTransition(async () => {
      const res = await deleteCommentAction(comment.id);
      if (res?.error) {
        alert(res.error);
      } else {
        setShowConfirmDelete(false);
      }
    });
  };

  const formatDate = (dateInput: Date | string) => {
    const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    return d.toLocaleDateString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
      {/* Root Comment Box */}
      <div
        className="glass-card"
        style={{
          padding: "16px",
          display: "flex",
          gap: "12px",
          position: "relative",
          background: isReply ? "rgba(255, 255, 255, 0.01)" : "rgba(255, 255, 255, 0.03)",
          border: isReply ? "1px dashed var(--border-color)" : "1px solid var(--border-color)",
        }}
      >
        <Link href={`/profile/${comment.author.username}`}>
          <Image
            src={comment.author.profile?.avatarUrl || ""}
            alt={comment.author.profile?.displayName || comment.author.username}
            className="avatar avatar-sm"
            width={36}
            height={36}
            unoptimized
          />
        </Link>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
              <Link
                href={`/profile/${comment.author.username}`}
                className="author-name"
                style={{ fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
              >
                {comment.author.profile?.displayName || comment.author.username}
              </Link>
              <span
                className="author-username"
                style={{ fontSize: "0.8rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
              >
                @{comment.author.username}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
              <span className="post-time" style={{ fontSize: "0.75rem" }}>
                {formatDate(comment.createdAt)}
              </span>
              {canDelete && (
                <button
                  onClick={handleDeleteComment}
                  disabled={isPending}
                  className="btn-icon"
                  style={{ color: "var(--danger-color)", padding: "2px", cursor: "pointer", display: "flex", alignItems: "center" }}
                  title="ลบความคิดเห็น"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          <div style={{ color: "var(--text-primary)", fontSize: "0.95rem", lineHeight: "1.4", wordBreak: "break-word" }}>
            {comment.content}
          </div>

          {/* Action Row */}
          {!isReply && (
            <div style={{ display: "flex", marginTop: "4px" }}>
              <button
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="action-btn"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: showReplyForm ? "var(--accent-color)" : "var(--text-muted)",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.8rem",
                  padding: "4px 8px 4px 0",
                  fontWeight: 600,
                }}
              >
                <MessageSquare size={14} />
                <span>ตอบกลับ</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reply Form */}
      {showReplyForm && (
        <div style={{ paddingLeft: "32px", width: "100%" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <CornerDownRight size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <CreateComment
                postId={postId}
                avatarUrl={currentUserAvatarUrl}
                parentId={comment.id}
                onSuccess={() => setShowReplyForm(false)}
                placeholder={`ตอบกลับ @${comment.author.username}...`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Nested Replies Rendering */}
      {replies.length > 0 && (
        <div
          style={{
            paddingLeft: "32px",
            borderLeft: "2px solid var(--border-color)",
            marginLeft: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            width: "calc(100% - 16px)",
          }}
        >
          {replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              postId={postId}
              currentUserId={currentUserId}
              postAuthorId={postAuthorId}
              currentUserAvatarUrl={currentUserAvatarUrl}
              isReply={true}
            />
          ))}
        </div>
      )}
      {/* Confirm Delete Comment Modal */}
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
            e.stopPropagation();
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
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>ลบความคิดเห็นอย่างถาวร?</h3>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
                คุณแน่ใจหรือไม่ว่าต้องการลบความคิดเห็นนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้ และการตอบกลับย่อยทั้งหมด (ถ้ามี) จะถูกลบไปด้วย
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
