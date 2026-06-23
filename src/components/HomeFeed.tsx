"use client";

import { useState } from "react";
import CreatePost from "./CreatePost";
import PostCard from "./PostCard";

interface Post {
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
}

interface HomeFeedProps {
  forYouPosts: any[];
  followingPosts: any[];
  currentUserId: string;
  avatarUrl: string;
}

export default function HomeFeed({
  forYouPosts,
  followingPosts,
  currentUserId,
  avatarUrl,
}: HomeFeedProps) {
  const [tab, setTab] = useState<"for-you" | "following">("for-you");

  const postsToRender = tab === "for-you" ? forYouPosts : followingPosts;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Feed Tabs Bar */}
      <div
        className="glass-card"
        style={{
          display: "flex",
          borderBottom: "1px solid var(--border-color)",
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
        }}
      >
        <button
          onClick={() => setTab("for-you")}
          style={{
            flex: 1,
            padding: "16px",
            background: "none",
            border: "none",
            color: tab === "for-you" ? "var(--accent-color)" : "var(--text-secondary)",
            fontWeight: tab === "for-you" ? 700 : 500,
            fontFamily: "inherit",
            fontSize: "1rem",
            cursor: "pointer",
            position: "relative",
            transition: "var(--transition-smooth)",
            outline: "none",
          }}
        >
          สำหรับคุณ
          {tab === "for-you" && (
            <span
              style={{
                position: "absolute",
                bottom: 0,
                left: "30%",
                right: "30%",
                height: "3px",
                background: "var(--accent-gradient)",
                borderRadius: "3px 3px 0 0",
              }}
            />
          )}
        </button>
        <button
          onClick={() => setTab("following")}
          style={{
            flex: 1,
            padding: "16px",
            background: "none",
            border: "none",
            color: tab === "following" ? "var(--accent-color)" : "var(--text-secondary)",
            fontWeight: tab === "following" ? 700 : 500,
            fontFamily: "inherit",
            fontSize: "1rem",
            cursor: "pointer",
            position: "relative",
            transition: "var(--transition-smooth)",
            outline: "none",
          }}
        >
          กำลังติดตาม
          {tab === "following" && (
            <span
              style={{
                position: "absolute",
                bottom: 0,
                left: "30%",
                right: "30%",
                height: "3px",
                background: "var(--accent-gradient)",
                borderRadius: "3px 3px 0 0",
              }}
            />
          )}
        </button>
      </div>

      {/* Post Creator Input */}
      <CreatePost avatarUrl={avatarUrl} />

      {/* Feed Posts List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {postsToRender.length === 0 ? (
          <div
            className="glass-card"
            style={{
              padding: "40px",
              textAlign: "center",
              color: "var(--text-muted)",
            }}
          >
            <p style={{ fontSize: "1.1rem", marginBottom: "8px", color: "var(--text-primary)" }}>
              {tab === "following"
                ? "จักรวาลของคุณยังคงเงียบสงบ"
                : "ยังไม่มีโพสต์ใด ๆ ในเนบิวลาขณะนี้"}
            </p>
            <p style={{ fontSize: "0.9rem" }}>
              {tab === "following"
                ? "ลองติดตามผู้ใช้อื่น หรือสลับไปแท็บ 'สำหรับคุณ' เพื่อดูโพสต์ทั้งหมด!"
                : "สร้างโพสต์ใหม่เพื่อเริ่มบทสนทนาแรกในระบบได้เลย!"}
            </p>
          </div>
        ) : (
          postsToRender.map((post) => (
            <PostCard key={post.id} post={post} currentUserId={currentUserId} />
          ))
        )}
      </div>
    </div>
  );
}
