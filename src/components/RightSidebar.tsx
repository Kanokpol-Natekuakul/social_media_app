import Link from "next/link";
import Image from "next/image";
import FollowButton from "./FollowButton";

interface RightSidebarProps {
  suggestions: Array<{
    id: string;
    username: string;
    profile: {
      displayName: string;
      avatarUrl: string;
    } | null;
  }>;
  followingIds: string[];
  trends?: Array<{
    name: string;
    count: number;
  }>;
}

export default function RightSidebar({ suggestions, followingIds, trends = [] }: RightSidebarProps) {
  const hasContent = suggestions.length > 0 || trends.length > 0;
  if (!hasContent) return null;

  return (
    <aside className="right-sidebar">
      {/* Suggestions Section */}
      {suggestions.length > 0 && (
        <div className="sidebar-section glass-card">
          <h3 className="sidebar-section-title">จักรวาลที่น่าติดตาม</h3>
          <div className="user-suggestion-list">
            {suggestions.map((user) => {
              const isFollowing = followingIds.includes(user.id);
              return (
                <div key={user.id} className="user-suggestion-item">
                  <div className="user-suggestion-info">
                    <Link href={`/profile/${user.username}`}>
                      <Image
                        src={user.profile?.avatarUrl || ""}
                        alt={user.profile?.displayName || user.username}
                        className="avatar avatar-sm"
                        width={36}
                        height={36}
                        unoptimized
                      />
                    </Link>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", maxWidth: "120px" }}>
                      <Link
                        href={`/profile/${user.username}`}
                        style={{
                          fontWeight: 600,
                          fontSize: "0.9rem",
                          color: "var(--text-primary)",
                          textDecoration: "none",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {user.profile?.displayName || user.username}
                      </Link>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        @{user.username}
                      </span>
                    </div>
                  </div>
                  <FollowButton userId={user.id} isFollowing={isFollowing} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trending Section */}
      {trends.length > 0 && (
        <div className="sidebar-section glass-card" style={{ marginTop: "20px" }}>
          <h3 className="sidebar-section-title">คำฮิตติดเทรนด์</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {trends.map((trend) => (
              <div key={trend.name} style={{ display: "flex", flexDirection: "column" }}>
                <Link
                  href={`/hashtag/${trend.name}`}
                  style={{
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    color: "var(--text-primary)",
                    textDecoration: "none",
                  }}
                  className="trend-link"
                >
                  #{trend.name}
                </Link>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "2px" }}>
                  {trend.count} โพสต์
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
