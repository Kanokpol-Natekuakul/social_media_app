"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2 } from "lucide-react";
import { sendMessageAction } from "@/app/actions";

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: Date | string;
}

interface ChatWindowProps {
  initialMessages: Message[];
  currentUserId: string;
  recipient: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
}

export default function ChatWindow({ initialMessages, currentUserId, recipient }: ChatWindowProps) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll to bottom on mount and when messages change
  useEffect(() => {
    scrollToBottom();
  }, [initialMessages]);

  // Poll for new messages every 3 seconds to keep UI in sync without websockets
  useEffect(() => {
    const interval = setInterval(() => {
      router.refresh();
    }, 3000);

    return () => clearInterval(interval);
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContent = content.trim();
    if (!cleanContent || isPending) return;

    setContent(""); // Clear input immediately
    
    startTransition(async () => {
      const res = await sendMessageAction(recipient.id, cleanContent);
      if (res?.error) {
        alert(res.error);
        setContent(cleanContent); // Restore input on error
      } else {
        router.refresh();
      }
    });
  };

  const formatDate = (dateInput: Date | string) => {
    const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    return d.toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="glass-card"
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        borderRadius: "var(--radius-md)",
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--border-color)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          background: "rgba(8, 7, 16, 0.4)",
        }}
      >
        <img
          src={recipient.avatarUrl}
          alt={recipient.displayName}
          className="avatar avatar-sm"
          style={{ border: "1px solid var(--border-color)" }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: 600, fontSize: "1.05rem", color: "var(--text-primary)" }}>{recipient.displayName}</span>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>@{recipient.username}</span>
        </div>
      </header>

      {/* Message List */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {initialMessages.length === 0 ? (
          <div
            style={{
              margin: "auto",
              color: "var(--text-muted)",
              textAlign: "center",
              fontSize: "0.95rem",
              padding: "40px 20px"
            }}
          >
            <p>เริ่มส่งข้อความทักทาย {recipient.displayName} ได้เลย! ✨</p>
          </div>
        ) : (
          initialMessages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isMe ? "flex-end" : "flex-start",
                  width: "100%",
                }}
              >
                <div
                  style={{
                    maxWidth: "70%",
                    padding: "10px 16px",
                    fontSize: "0.95rem",
                    lineHeight: "1.4",
                    wordBreak: "break-word",
                    color: "#ffffff",
                    background: isMe
                      ? "var(--accent-gradient)"
                      : "var(--bg-surface-hover)",
                    border: isMe ? "none" : "1px solid var(--border-color)",
                    borderRadius: isMe ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                  }}
                >
                  {msg.content}
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    marginTop: "4px",
                    padding: "0 4px",
                  }}
                >
                  {formatDate(msg.createdAt)}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer form */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: "16px 20px",
          borderTop: "1px solid var(--border-color)",
          display: "flex",
          gap: "12px",
          background: "rgba(8, 7, 16, 0.4)",
        }}
      >
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="พิมพ์ข้อความของคุณ..."
          className="glass-input"
          style={{
            borderRadius: "var(--radius-md)",
            fontSize: "0.95rem",
          }}
          disabled={isPending}
        />
        <button
          type="submit"
          className="btn-primary"
          style={{
            borderRadius: "var(--radius-md)",
            padding: "12px 18px",
            flexShrink: 0,
          }}
          disabled={!content.trim() || isPending}
        >
          {isPending ? (
            <Loader2 size={18} className="spinner" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>
    </div>
  );
}
