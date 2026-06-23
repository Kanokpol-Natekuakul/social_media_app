import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import HomeFeed from "@/components/HomeFeed";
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

  // Get all posts in the system for "For You" feed
  const forYouPosts = await db.post.findMany({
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

  // Filter in memory for "Following" feed
  const followingPosts = forYouPosts.filter((post) => feedUserIds.includes(post.authorId));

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

        <HomeFeed
          forYouPosts={forYouPosts}
          followingPosts={followingPosts}
          currentUserId={currentUser.id}
          avatarUrl={currentUser.profile?.avatarUrl || ""}
        />
      </main>

      <RightSidebar suggestions={suggestions} followingIds={followedIds} trends={trends} />
    </div>
  );
}
