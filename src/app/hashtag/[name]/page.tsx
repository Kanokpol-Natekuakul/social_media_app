import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import PostCard from "@/components/PostCard";
import RightSidebar from "@/components/RightSidebar";
import { getTrendingHashtags } from "@/lib/trends";
import Link from "next/link";
import { ArrowLeft, Hash } from "lucide-react";

export const dynamic = "force-dynamic";

interface HashtagPageProps {
  params: Promise<{ name: string }>;
}

export default async function HashtagPage({ params }: HashtagPageProps) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  const { name } = await params;

  // Get followed user IDs
  const following = await db.follow.findMany({
    where: { followerId: currentUser.id },
    select: { followeeId: true },
  });
  const followedIds = following.map((f) => f.followeeId);

  // Get posts containing the hashtag
  const posts = await db.post.findMany({
    where: {
      hashtags: {
        some: {
          hashtagName: name,
        },
      },
    },
    include: {
      author: {
        include: {
          profile: true,
        },
      },
      reactions: {
        select: {
          userId: true,
        },
      },
      bookmarks: {
        select: {
          userId: true,
        },
      },
      _count: {
        select: {
          reactions: true,
          comments: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Get suggestions
  const suggestions = await db.user.findMany({
    where: {
      id: {
        not: currentUser.id,
        notIn: followedIds,
      },
    },
    include: {
      profile: true,
    },
    take: 5,
  });

  const trends = await getTrendingHashtags();

  return (
    <div className="layout-container">
      <Sidebar
        currentUsername={currentUser.username}
        currentDisplayName={currentUser.profile?.displayName}
        currentAvatarUrl={currentUser.profile?.avatarUrl}
        activePath="/explore"
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none", gap: "16px", justifyContent: "flex-start" }}>
          <Link href="/explore" className="btn-icon" style={{ color: "var(--text-primary)" }} title="กลับ">
            <ArrowLeft size={20} />
          </Link>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <h2 style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <Hash size={20} style={{ color: "var(--accent-color)" }} />
              <span>{name}</span>
            </h2>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{posts.length} โพสต์</span>
          </div>
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {posts.length === 0 ? (
            <div className="glass-card" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
              <p style={{ fontSize: "1.1rem" }}>ยังไม่มีโพสต์ที่ติดแฮชแท็กนี้</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={currentUser.id} />
            ))
          )}
        </div>
      </main>

      <RightSidebar suggestions={suggestions} followingIds={followedIds} trends={trends} />
    </div>
  );
}
