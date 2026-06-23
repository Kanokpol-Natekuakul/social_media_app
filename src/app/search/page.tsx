import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import PostCard from "@/components/PostCard";
import FollowButton from "@/components/FollowButton";
import { getTrendingHashtags } from "@/lib/trends";
import Link from "next/link";
import { Search, User, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; tab?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const { q, tab: rawTab } = await searchParams;
  const query = q?.trim() || "";
  const tab = rawTab || "all";

  // 1. Search database if query is present
  let users: any[] = [];
  let posts: any[] = [];

  if (query) {
    // Search users by username or displayName
    users = await db.user.findMany({
      where: {
        OR: [
          { username: { contains: query } },
          {
            profile: {
              displayName: { contains: query },
            },
          },
        ],
      },
      include: {
        profile: true,
        _count: {
          select: {
            followers: true,
          },
        },
      },
      take: 10,
    });

    // Search posts by content containing query
    posts = await db.post.findMany({
      where: {
        content: { contains: query },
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
        _count: {
          select: {
            reactions: true,
            comments: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // 2. Fetch data for RightSidebar & Sidebar
  const following = await db.follow.findMany({
    where: { followerId: currentUser.id },
    select: { followeeId: true },
  });
  const followedIds = following.map((f) => f.followeeId);

  // Suggestions for RightSidebar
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
        activePath="/search"
        unreadNotificationsCount={unreadCount}
        unreadMessagesCount={unreadDMsCount}
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Search size={22} style={{ color: "var(--accent-color)" }} />
            <h2>ค้นหา</h2>
          </div>
        </header>

        {/* Large search input directly on feed for easy typing */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <form action="/search" method="GET" style={{ display: "flex", gap: "12px" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="พิมพ์สิ่งที่คุณต้องการค้นหา..."
                className="glass-input"
                style={{
                  paddingLeft: "42px",
                }}
              />
              <Search
                size={18}
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                  pointerEvents: "none",
                }}
              />
            </div>
            <button type="submit" className="btn-primary">
              ค้นหา
            </button>
          </form>
        </div>

        {/* Search Results */}
        {!query ? (
          <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ display: "inline-flex", padding: "16px", borderRadius: "50%", background: "rgba(255, 255, 255, 0.03)", marginBottom: "16px" }}>
              <Search size={40} style={{ color: "var(--text-muted)" }} />
            </div>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "8px", color: "var(--text-primary)" }}>ค้นหาในจักรวาลเนบิวลา</h3>
            <p style={{ fontSize: "0.9rem" }}>พิมพ์ชื่อผู้ใช้ หรือคำสำคัญในโพสต์ที่คุณกำลังมองหาด้านบนได้เลย</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Summary text */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", padding: "0 8px" }}>
              <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)" }}>
                ผลการค้นหาสำหรับ <strong style={{ color: "var(--text-primary)" }}>“{query}”</strong>
              </p>
            </div>

            {/* Premium Tabs */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                padding: "6px",
                background: "rgba(255, 255, 255, 0.02)",
                border: "1px solid var(--border-color)",
                borderRadius: "var(--radius-md)",
                margin: "0 8px",
              }}
            >
              {[
                { id: "all", label: "ทั้งหมด" },
                { id: "users", label: `ผู้ใช้ (${users.length})` },
                { id: "posts", label: `โพสต์ (${posts.length})` },
              ].map((t) => {
                const isActive = tab === t.id;
                return (
                  <Link
                    key={t.id}
                    href={`/search?q=${encodeURIComponent(query)}&tab=${t.id}`}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "var(--radius-sm)",
                      textDecoration: "none",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      transition: "var(--transition-smooth)",
                      background: isActive ? "var(--accent-gradient)" : "transparent",
                      color: isActive ? "#ffffff" : "var(--text-muted)",
                      boxShadow: isActive ? "0 4px 15px rgba(124, 58, 237, 0.25)" : "none",
                    }}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </div>

            {/* Users section */}
            {(tab === "all" || tab === "users") && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, padding: "0 8px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <User size={18} style={{ color: "var(--accent-color)" }} />
                  <span>ผู้ใช้ ({users.length})</span>
                </h3>
                
                {users.length === 0 ? (
                  <div className="glass-card" style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.95rem" }}>
                    ไม่พบผู้ใช้ที่ตรงกับเงื่อนไข
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {users.map((user) => (
                      <div
                        key={user.id}
                        className="glass-card"
                        style={{
                          padding: "16px 20px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "16px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }}>
                          <Link href={`/profile/${user.username}`} style={{ flexShrink: 0 }}>
                            <img
                              src={user.profile?.avatarUrl || ""}
                              alt={user.profile?.displayName || user.username}
                              className="avatar avatar-md"
                              style={{ border: "1px solid var(--border-color)" }}
                            />
                          </Link>
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
                            <Link
                              href={`/profile/${user.username}`}
                              className="author-name"
                              style={{ fontSize: "1rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                            >
                              {user.profile?.displayName || user.username}
                            </Link>
                            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              @{user.username}
                            </span>
                            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                              {user._count.followers} ผู้ติดตาม
                            </span>
                          </div>
                        </div>
                        
                        {user.id !== currentUser.id && (
                          <FollowButton userId={user.id} isFollowing={followedIds.includes(user.id)} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Posts section */}
            {(tab === "all" || tab === "posts") && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, padding: "0 8px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <FileText size={18} style={{ color: "var(--accent-color)" }} />
                  <span>โพสต์ ({posts.length})</span>
                </h3>

                {posts.length === 0 ? (
                  <div className="glass-card" style={{ padding: "35px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.95rem" }}>
                    ไม่พบโพสต์ที่ตรงกับคำค้นหา
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {posts.map((post) => (
                      <PostCard key={post.id} post={post} currentUserId={currentUser.id} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <RightSidebar
        suggestions={suggestions}
        followingIds={followedIds}
        trends={trends}
      />
    </div>
  );
}
