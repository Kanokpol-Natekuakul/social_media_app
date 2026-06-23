import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import FollowButton from "@/components/FollowButton";
import { getTrendingHashtags } from "@/lib/trends";
import Link from "next/link";
import { Heart, MessageSquare, UserPlus, Trash2, Bell } from "lucide-react";
import { clearNotificationsAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  // 1. Fetch notifications first to display their unread state correctly
  const notifications = await db.notification.findMany({
    where: { userId: currentUser.id },
    include: {
      notifier: {
        include: {
          profile: true,
        },
      },
      post: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // 2. Mark them as read in the database
  if (notifications.some((n) => !n.read)) {
    await db.notification.updateMany({
      where: { userId: currentUser.id, read: false },
      data: { read: true },
    });
  }

  // 3. Fetch data for RightSidebar suggestions
  const following = await db.follow.findMany({
    where: { followerId: currentUser.id },
    select: { followeeId: true },
  });
  const followedIds = following.map((f) => f.followeeId);

  // Suggestions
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
  const unreadDMsCount = await getUnreadMessagesCount(currentUser.id);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="layout-container">
      <Sidebar
        currentUsername={currentUser.username}
        currentDisplayName={currentUser.profile?.displayName}
        currentAvatarUrl={currentUser.profile?.avatarUrl}
        activePath="/notifications"
        unreadNotificationsCount={0}
        unreadMessagesCount={unreadDMsCount}
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Bell size={22} style={{ color: "var(--accent-color)" }} />
            <h2>การแจ้งเตือน</h2>
          </div>
          {notifications.length > 0 && (
            <form action={clearNotificationsAction}>
              <button
                type="submit"
                className="action-btn"
                style={{
                  color: "var(--danger-color)",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.9rem",
                  padding: "6px 12px",
                  borderRadius: "var(--radius-sm)",
                  background: "rgba(239, 68, 68, 0.08)",
                  border: "1px solid rgba(239, 68, 68, 0.15)",
                }}
                title="ล้างการแจ้งเตือนทั้งหมด"
              >
                <Trash2 size={16} />
                <span>ล้างทั้งหมด</span>
              </button>
            </form>
          )}
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {notifications.length === 0 ? (
            <div className="glass-card" style={{ padding: "60px 40px", textAlign: "center", color: "var(--text-muted)" }}>
              <div style={{ display: "inline-flex", padding: "16px", borderRadius: "50%", background: "rgba(255, 255, 255, 0.03)", marginBottom: "16px", color: "var(--text-muted)" }}>
                <Bell size={40} />
              </div>
              <p style={{ fontSize: "1.1rem", marginBottom: "8px", fontWeight: 600 }}>ยังไม่มีการแจ้งเตือน</p>
              <p style={{ fontSize: "0.9rem" }}>เมื่อมีความเคลื่อนไหวเกี่ยวกับโพสต์หรือบัญชีของคุณ จะแสดงขึ้นที่นี่</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const notifierName = notification.notifier?.profile?.displayName || notification.notifier?.username || "ผู้ใช้เนบิวลา";
              const notifierUsername = notification.notifier?.username || "unknown";
              const avatarUrl = notification.notifier?.profile?.avatarUrl || "";
              const hasPost = !!notification.post;
              const postContent = notification.post?.content || "";
              
              // Define elements based on notification type
              let iconElement = null;
              let descriptionText = "";
              let targetUrl = "#";

              if (notification.type === "LIKE") {
                iconElement = <Heart fill="currentColor" size={18} style={{ color: "#ec4899" }} />;
                descriptionText = "ถูกใจโพสต์ของคุณ";
                targetUrl = hasPost ? `/post/${notification.postId}` : "#";
              } else if (notification.type === "COMMENT") {
                iconElement = <MessageSquare fill="currentColor" size={18} style={{ color: "#3b82f6" }} />;
                descriptionText = "แสดงความคิดเห็นบนโพสต์ของคุณ";
                targetUrl = hasPost ? `/post/${notification.postId}` : "#";
              } else if (notification.type === "FOLLOW") {
                iconElement = <UserPlus size={18} style={{ color: "#10b981" }} />;
                descriptionText = "เริ่มติดตามคุณ";
                targetUrl = `/profile/${notifierUsername}`;
              }

              return (
                <div
                  key={notification.id}
                  className="glass-card"
                  style={{
                    padding: "16px 20px",
                    display: "flex",
                    gap: "16px",
                    alignItems: "flex-start",
                    position: "relative",
                    transition: "var(--transition-smooth)",
                    borderLeft: !notification.read ? "3px solid var(--accent-color)" : "1px solid var(--border-color)",
                  }}
                >
                  {/* Unread Glow Dot */}
                  {!notification.read && (
                    <span
                      style={{
                        position: "absolute",
                        top: "16px",
                        right: "20px",
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "var(--accent-gradient)",
                        boxShadow: "0 0 8px var(--accent-color)",
                      }}
                    />
                  )}

                  {/* Icon Indicator Badge */}
                  <div
                    style={{
                      padding: "8px",
                      borderRadius: "50%",
                      background: 
                        notification.type === "LIKE" ? "rgba(236, 72, 153, 0.12)" :
                        notification.type === "COMMENT" ? "rgba(59, 130, 246, 0.12)" :
                        "rgba(16, 185, 129, 0.12)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginTop: "2px",
                      flexShrink: 0,
                    }}
                  >
                    {iconElement}
                  </div>

                  {/* Notifier Avatar */}
                  <Link href={`/profile/${notifierUsername}`} style={{ flexShrink: 0 }}>
                    <img
                      src={avatarUrl}
                      alt={notifierName}
                      className="avatar avatar-sm"
                      style={{ border: "1px solid var(--border-color)" }}
                    />
                  </Link>

                  {/* Notification Content */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.95rem", lineHeight: "1.4", wordBreak: "break-word" }}>
                      <Link href={`/profile/${notifierUsername}`} className="author-name" style={{ marginRight: "4px", fontSize: "0.95rem" }}>
                        {notifierName}
                      </Link>
                      <span style={{ color: "var(--text-muted)", marginRight: "6px" }}>
                        @{notifierUsername}
                      </span>
                      <span style={{ color: "var(--text-primary)" }}>
                        {descriptionText}
                      </span>
                    </div>

                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {formatDate(notification.createdAt)}
                    </span>

                    {notification.type === "FOLLOW" && (
                      <div style={{ marginTop: "6px" }}>
                        <FollowButton
                          userId={notification.notifierId}
                          isFollowing={followedIds.includes(notification.notifierId)}
                        />
                      </div>
                    )}

                    {/* Optional Post Content Preview */}
                    {hasPost && (postContent || notification.post?.imageUrl) && (
                      <Link
                        href={targetUrl}
                        style={{
                          textDecoration: "none",
                          marginTop: "6px",
                          display: "block",
                          width: "100%",
                        }}
                      >
                        <div
                          className="glass-card"
                          style={{
                            padding: "10px 14px",
                            background: "rgba(255, 255, 255, 0.02)",
                            border: "1px solid rgba(255, 255, 255, 0.04)",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "0.85rem",
                            color: "var(--text-secondary)",
                            lineHeight: "1.4",
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            cursor: "pointer",
                            transition: "var(--transition-smooth)",
                          }}
                        >
                          {postContent && (
                            <p style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {postContent}
                            </p>
                          )}
                          {notification.post?.imageUrl && (
                            <div style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              fontSize: "0.75rem",
                              color: "var(--text-muted)",
                              marginTop: "4px"
                            }}>
                              <span style={{
                                width: "24px",
                                height: "24px",
                                borderRadius: "4px",
                                overflow: "hidden",
                                display: "inline-block",
                                border: "1px solid var(--border-color)",
                                flexShrink: 0
                              }}>
                                <img
                                  src={notification.post.imageUrl}
                                  alt="Preview"
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                              </span>
                              <span>แนบรูปภาพ</span>
                            </div>
                          )}
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      <RightSidebar suggestions={suggestions} followingIds={followedIds} trends={trends} />
    </div>
  );
}
