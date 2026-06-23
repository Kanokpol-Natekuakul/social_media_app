import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import PostCard from "@/components/PostCard";
import RightSidebar from "@/components/RightSidebar";
import { getTrendingHashtags } from "@/lib/trends";
import { Bookmark } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BookmarksPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  // Get user's followed IDs for RightSidebar suggestions
  const following = await db.follow.findMany({
    where: { followerId: currentUser.id },
    select: { followeeId: true },
  });
  const followedIds = following.map((f) => f.followeeId);

  // Get user's saved/bookmarked posts
  const bookmarks = await db.bookmark.findMany({
    where: { userId: currentUser.id },
    include: {
      post: {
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
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const posts = bookmarks.map((b) => b.post);

  // Get suggestions for RightSidebar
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
  const unreadCount = await getUnreadNotificationsCount(currentUser.id);
  const unreadDMsCount = await getUnreadMessagesCount(currentUser.id);

  return (
    <div className="layout-container">
      <Sidebar
        currentUsername={currentUser.username}
        currentDisplayName={currentUser.profile?.displayName}
        currentAvatarUrl={currentUser.profile?.avatarUrl}
        activePath="/bookmarks"
        unreadNotificationsCount={unreadCount}
        unreadMessagesCount={unreadDMsCount}
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Bookmark size={22} style={{ color: "var(--accent-color)" }} />
            <h2>รายการบันทึก</h2>
          </div>
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {posts.length === 0 ? (
            <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", color: "var(--text-muted)" }}>
              <div style={{ display: "inline-flex", padding: "16px", borderRadius: "50%", background: "rgba(255, 255, 255, 0.03)", marginBottom: "16px", color: "var(--text-muted)" }}>
                <Bookmark size={40} />
              </div>
              <p style={{ fontSize: "1.1rem", marginBottom: "8px", fontWeight: 600 }}>ยังไม่มีโพสต์ที่บันทึกไว้</p>
              <p style={{ fontSize: "0.9rem" }}>คุณสามารถบันทึกโพสต์ที่ชอบเพื่อเก็บไว้ดูทีหลังได้โดยกดปุ่มบันทึกบนโพสต์</p>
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
