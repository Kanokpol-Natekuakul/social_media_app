"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2, Smile, Image, X } from "lucide-react";
import { sendMessageAction } from "@/app/actions";

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  imageUrl?: string | null;
  read: boolean;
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

const POPULAR_EMOJIS = [
  "😊", "😂", "🤣", "😍", "🥰", "😘", "😜", "🤔", "🙄", "😢", 
  "😭", "😡", "👍", "👎", "🔥", "✨", "❤️", "💔", "🙌", "🎉", 
  "🚀", "🌟", "💡", "👏", "💯", "👋", "👀", "🎈", "🍻", "💬"
];

export default function ChatWindow({ initialMessages, currentUserId, recipient }: ChatWindowProps) {
  const [content, setContent] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isPending, startTransition] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024 * 2) {
        alert("รูปภาพต้องมีขนาดไม่เกิน 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContent = content.trim();
    if (!cleanContent && !imagePreview) return;
    if (isPending) return;

    const imgToSend = imagePreview;

    setContent(""); // Clear input immediately
    setImagePreview(null);
    setShowEmojiPicker(false);
    
    startTransition(async () => {
      const res = await sendMessageAction(recipient.id, cleanContent, imgToSend || undefined);
      if (res?.error) {
        alert(res.error);
        setContent(cleanContent); // Restore input on error
        setImagePreview(imgToSend);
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
                className="chat-message-item"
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
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    alignItems: isMe ? "flex-end" : "flex-start",
                  }}
                >
                  {msg.imageUrl && (
                    <div
                      style={{
                        borderRadius: "12px",
                        overflow: "hidden",
                        border: "1px solid var(--border-color)",
                        maxWidth: "100%",
                        maxHeight: "220px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(255, 255, 255, 0.02)",
                      }}
                    >
                      <img
                        src={msg.imageUrl}
                        alt="Shared"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "220px",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </div>
                  )}
                  {msg.content && (
                    <div
                      style={{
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
                  )}
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    marginTop: "4px",
                    padding: "0 4px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span>{formatDate(msg.createdAt)}</span>
                  {isMe && (
                    <span style={{ 
                      color: msg.read ? "var(--accent-color)" : "var(--text-muted)", 
                      fontWeight: msg.read ? 600 : 400 
                    }}>
                      • {msg.read ? "อ่านแล้ว" : "ส่งแล้ว"}
                    </span>
                  )}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <style>{`
        .emoji-grid-btn {
          background: transparent;
          border: none;
          font-size: 1.4rem;
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.1s ease;
          border-radius: 6px;
        }
        .emoji-grid-btn:hover {
          transform: scale(1.25);
          background: rgba(255, 255, 255, 0.08);
        }
      `}</style>

      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <div
          className="glass-card"
          style={{
            position: "absolute",
            bottom: "80px",
            left: "20px",
            width: "280px",
            padding: "12px",
            display: "grid",
            gridTemplateColumns: "repeat(6, 1fr)",
            gap: "8px",
            zIndex: 100,
            background: "var(--bg-surface)",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
            border: "1px solid var(--border-color)",
            borderRadius: "var(--radius-md)",
          }}
        >
          {POPULAR_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                setContent((prev) => prev + emoji);
                setShowEmojiPicker(false);
              }}
              className="emoji-grid-btn"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Image Preview attachment bar */}
      {imagePreview && (
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid var(--border-color)",
            background: "rgba(255, 255, 255, 0.02)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "60px",
              height: "60px",
              borderRadius: "8px",
              overflow: "hidden",
              border: "1px solid var(--border-color)",
            }}
          >
            <img
              src={imagePreview}
              alt="Preview"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <button
              type="button"
              onClick={() => setImagePreview(null)}
              style={{
                position: "absolute",
                top: "2px",
                right: "2px",
                background: "rgba(0, 0, 0, 0.7)",
                border: "none",
                borderRadius: "50%",
                color: "#fff",
                width: "18px",
                height: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={12} />
            </button>
          </div>
          <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>รูปภาพที่เลือกพร้อมส่ง</span>
        </div>
      )}

      {/* Footer form */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: "16px 20px",
          borderTop: "1px solid var(--border-color)",
          display: "flex",
          gap: "12px",
          background: "rgba(8, 7, 16, 0.4)",
          position: "relative",
          alignItems: "center",
        }}
      >
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="btn-icon"
          style={{
            color: showEmojiPicker ? "var(--accent-color)" : "var(--text-muted)",
            padding: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid var(--border-color)",
            borderRadius: "var(--radius-sm)",
          }}
          title="เพิ่มอิโมจิ"
          disabled={isPending}
        >
          <Smile size={18} />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn-icon"
          style={{
            color: imagePreview ? "var(--accent-color)" : "var(--text-muted)",
            padding: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid var(--border-color)",
            borderRadius: "var(--radius-sm)",
          }}
          title="แนบรูปภาพ"
          disabled={isPending}
        >
          <Image size={18} />
        </button>

        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="พิมพ์ข้อความของคุณ..."
          className="glass-input"
          style={{
            borderRadius: "var(--radius-md)",
            fontSize: "0.95rem",
            flex: 1,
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
          disabled={(!content.trim() && !imagePreview) || isPending}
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
