"use client";

import { useState, useTransition, useRef } from "react";
import Image from "next/image";
import { createPostAction } from "@/app/actions";
import { Send, Image as ImageIcon, X } from "lucide-react";

interface CreatePostProps {
  avatarUrl: string;
}

export default function CreatePost({ avatarUrl }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("ขนาดรูปภาพต้องไม่เกิน 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachmentUrl(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !attachmentUrl) return;
    if (content.length > 280) return;

    setError(null);
    startTransition(async () => {
      const res = await createPostAction(content, attachmentUrl || undefined);
      if (res?.error) {
        setError(res.error);
      } else {
        setContent("");
        setAttachmentUrl(null);
      }
    });
  };

  const isWarning = content.length > 250;
  const isOverLimit = content.length > 280;

  return (
    <div className="create-post-card glass-card">
      <form onSubmit={handleSubmit} className="create-post-form">
        <div className="textarea-container">
          <Image src={avatarUrl} alt="My avatar" className="avatar" width={48} height={48} unoptimized />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <textarea
              className="create-post-textarea"
              placeholder="มีอะไรใหม่ในจักรวาลของคุณวันนี้..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isPending}
            />
            
            {/* Attachment Preview */}
            {attachmentUrl && (
              <div
                style={{
                  position: "relative",
                  marginTop: "12px",
                  maxWidth: "100%",
                  maxHeight: "300px",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  border: "1px solid var(--border-color)",
                }}
              >
                <img
                  src={attachmentUrl}
                  alt="Attachment Preview"
                  style={{
                    width: "100%",
                    height: "auto",
                    display: "block",
                    objectFit: "cover",
                    maxHeight: "300px",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setAttachmentUrl(null)}
                  className="btn-icon"
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    backgroundColor: "rgba(0,0,0,0.6)",
                    borderRadius: "50%",
                    padding: "6px",
                    color: "#fff",
                  }}
                  disabled={isPending}
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {error && <div style={{ color: "var(--danger-color)", fontSize: "0.9rem" }}>{error}</div>}

        <div className="form-actions">
          {/* Upload Button */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageChange}
              style={{ display: "none" }}
              disabled={isPending}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-icon"
              title="แนบรูปภาพ"
              style={{ color: "var(--accent-color)" }}
              disabled={isPending}
            >
              <ImageIcon size={20} />
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {content.length > 0 && (
              <div style={{ position: "relative", width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="24" height="24" style={{ transform: "rotate(-90deg)" }}>
                  <circle
                    cx="12"
                    cy="12"
                    r="8"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="8"
                    fill="none"
                    stroke={isOverLimit ? "var(--danger-color)" : isWarning ? "#f59e0b" : "var(--accent-color)"}
                    strokeWidth="2"
                    strokeDasharray={50.26}
                    strokeDashoffset={50.26 - (Math.min(content.length, 280) / 280) * 50.26}
                    style={{ transition: "stroke-dashoffset 0.1s ease" }}
                  />
                </svg>
                {isWarning && (
                  <span style={{
                    position: "absolute",
                    fontSize: "0.65rem",
                    color: isOverLimit ? "var(--danger-color)" : "var(--text-muted)",
                    fontWeight: 700
                  }}>
                    {Math.max(0, 280 - content.length)}
                  </span>
                )}
              </div>
            )}
            <button
              type="submit"
              className="btn-primary"
              disabled={(!content.trim() && !attachmentUrl) || isOverLimit || isPending}
              style={{ padding: "8px 16px", borderRadius: "8px" }}
            >
              {isPending ? "กำลังส่ง..." : (
                <>
                  <span>โพสต์</span>
                  <Send size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
