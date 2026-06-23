import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import PostCard from "@/components/PostCard";
import RightSidebar from "@/components/RightSidebar";
import FollowButton from "@/components/FollowButton";
import EditProfileButton from "@/components/EditProfileButton";
import { getTrendingHashtags } from "@/lib/trends";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const { username } = await params;

  // Get profile user
  const user = await db.user.findUnique({
    where: { username },
    include: {
      profile: true,
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  // Check if current user is following this user
  const followingRecord = await db.follow.findUnique({
    where: {
      followerId_followeeId: {
        followerId: currentUser.id,
        followeeId: user.id,
      },
    },
  });
  const isFollowing = followingRecord !== null;

  // Get user's posts
  const posts = await db.post.findMany({
    where: { authorId: user.id },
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

  // Get followed user IDs for current user (for RightSidebar suggestions)
  const myFollowing = await db.follow.findMany({
    where: { followerId: currentUser.id },
    select: { followeeId: true },
  });
  const myFollowedIds = myFollowing.map((f) => f.followeeId);

  // Suggestions
  const suggestions = await db.user.findMany({
    where: {
      id: {
        not: currentUser.id,
        notIn: myFollowedIds,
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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
    });
  };

  const isMe = currentUser.id === user.id;

  return (
    <div className="layout-container">
      <Sidebar
        currentUsername={currentUser.username}
        currentDisplayName={currentUser.profile?.displayName}
        currentAvatarUrl={currentUser.profile?.avatarUrl}
        activePath={isMe ? `/profile/${currentUser.username}` : `/profile/${username}`}
        unreadNotificationsCount={unreadCount}
        unreadMessagesCount={unreadDMsCount}
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none", gap: "16px", justifyContent: "flex-start" }}>
          <Link href="/" className="btn-icon" style={{ color: "var(--text-primary)" }} title="กลับ">
            <ArrowLeft size={20} />
          </Link>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <h2>{user.profile?.displayName || user.username}</h2>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{user._count.posts} โพสต์</span>
          </div>
        </header>

        <div className="profile-header-card glass-card">
          <div
            className="profile-cover"
            style={
              user.profile?.coverUrl
                ? { background: `url(${user.profile.coverUrl}) center/cover no-repeat` }
                : {}
            }
          ></div>
          <div className="profile-info-section">
            <div className="profile-avatar-row">
              <Image
                src={user.profile?.avatarUrl || ""}
                alt={user.profile?.displayName || user.username}
                className="avatar avatar-lg profile-avatar"
                width={80}
                height={80}
                unoptimized
              />
              {isMe ? (
                <EditProfileButton
                  displayName={user.profile?.displayName || ""}
                  bio={user.profile?.bio || ""}
                  avatarUrl={user.profile?.avatarUrl || ""}
                  coverUrl={user.profile?.coverUrl || ""}
                />
              ) : (
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <FollowButton userId={user.id} isFollowing={isFollowing} />
                  <Link
                    href={`/messages/${user.id}`}
                    className="btn-secondary"
                    style={{
                      padding: "6px 14px",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      height: "32px",
                    }}
                  >
                    ส่งข้อความ
                  </Link>
                </div>
              )}
            </div>

            <div className="profile-identity">
              <h1>{user.profile?.displayName || user.username}</h1>
              <p>@{user.username}</p>
            </div>

            <div className="profile-bio">{user.profile?.bio}</div>

            <div style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
              <Calendar size={16} />
              <span>เข้าร่วมเมื่อ {formatDate(user.createdAt)}</span>
            </div>

            <div className="profile-stats">
              <div className="stat-item">
                <strong>{user._count.following}</strong> กำลังติดตาม
              </div>
              <div className="stat-item">
                <strong>{user._count.followers}</strong> ผู้ติดตาม
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "8px" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, padding: "0 8px", display: "flex", alignItems: "center", gap: "8px" }}>
            <FileText size={18} />
            <span>โพสต์ทั้งหมด</span>
          </h3>

          {posts.length === 0 ? (
            <div className="glass-card" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
              <p>ยังไม่มีโพสต์จากผู้ใช้นี้</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={currentUser.id} />
            ))
          )}
        </div>
      </main>

      <RightSidebar suggestions={suggestions} followingIds={myFollowedIds} trends={trends} />
    </div>
  );
}
