"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { createCommentAction } from "@/app/actions";
import { Send } from "lucide-react";

interface CreateCommentProps {
  postId: string;
  avatarUrl: string;
  parentId?: string;
  onSuccess?: () => void;
  placeholder?: string;
}

export default function CreateComment({ postId, avatarUrl, parentId, onSuccess, placeholder }: CreateCommentProps) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setError(null);
    startTransition(async () => {
      const res = await createCommentAction(postId, content, parentId);
      if (res?.error) {
        setError(res.error);
      } else {
        setContent("");
        if (onSuccess) onSuccess();
      }
    });
  };

  return (
    <div className="glass-card" style={{ padding: "16px", marginTop: "8px" }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "12px", alignItems: "center" }}>
        <Image src={avatarUrl} alt="Avatar" className="avatar avatar-sm" width={36} height={36} unoptimized />
        <input
          type="text"
          className="glass-input"
          placeholder={placeholder || "เขียนความเห็นของคุณ..."}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isPending}
          style={{ flex: 1, padding: "8px 12px", borderRadius: "10px" }}
        />
        <button
          type="submit"
          disabled={!content.trim() || isPending}
          className="btn-primary"
          style={{ padding: "8px 12px", borderRadius: "10px" }}
        >
          <Send size={16} />
        </button>
      </form>
      {error && <div style={{ color: "var(--danger-color)", fontSize: "0.85rem", marginTop: "6px" }}>{error}</div>}
    </div>
  );
}
