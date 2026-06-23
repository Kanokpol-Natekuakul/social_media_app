import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import CreatePost from "@/components/CreatePost";
import PostCard from "@/components/PostCard";
import RightSidebar from "@/components/RightSidebar";
import { getTrendingHashtags } from "@/lib/trends";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  // Get followed user IDs
  const following = await db.follow.findMany({
    where: { followerId: currentUser.id },
    select: { followeeId: true },
  });
  
  const followedIds = following.map((f) => f.followeeId);
  const feedUserIds = [currentUser.id, ...followedIds];

  // Get feed posts
  const posts = await db.post.findMany({
    where: { authorId: { in: feedUserIds } },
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
      _count: {
        select: {
          reactions: true,
          comments: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Get suggestions (users not followed yet and not current user)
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
        activePath="/"
        unreadNotificationsCount={unreadCount}
        unreadMessagesCount={unreadDMsCount}
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none" }}>
          <h2>หน้าแรก</h2>
        </header>

        <CreatePost avatarUrl={currentUser.profile?.avatarUrl || ""} />

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {posts.length === 0 ? (
            <div className="glass-card" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
              <p style={{ fontSize: "1.1rem", marginBottom: "8px" }}>จักรวาลของคุณยังคงเงียบสงบ</p>
              <p style={{ fontSize: "0.9rem" }}>ลองติดตามผู้ใช้อื่น หรือสร้างโพสต์แรกของคุณเลย!</p>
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
