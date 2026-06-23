import Link from "next/link";
import { Home, User, LogOut, Compass, Bell, Search, MessageSquare } from "lucide-react";
import { logoutUser } from "@/app/actions";

interface SidebarProps {
  currentUsername?: string;
  currentDisplayName?: string;
  currentAvatarUrl?: string;
  activePath?: string;
  unreadNotificationsCount?: number;
  unreadMessagesCount?: number;
}

export default function Sidebar({
  currentUsername,
  currentDisplayName,
  currentAvatarUrl,
  activePath = "/",
  unreadNotificationsCount = 0,
  unreadMessagesCount = 0,
}: SidebarProps) {
  return (
    <aside className="left-sidebar">
      <div className="logo-container">
        <span>Nebula</span>
      </div>
      
      <nav>
        <ul className="nav-menu">
          <li>
            <Link href="/" className={`nav-link ${activePath === "/" ? "active" : ""}`}>
              <Home size={22} />
              <span>หน้าแรก</span>
            </Link>
          </li>
          <li>
            <Link href="/explore" className={`nav-link ${activePath === "/explore" ? "active" : ""}`}>
              <Compass size={22} />
              <span>สำรวจ</span>
            </Link>
          </li>
          {currentUsername && (
            <>
              <li>
                <Link href="/search" className={`nav-link ${activePath === "/search" ? "active" : ""}`}>
                  <Search size={22} />
                  <span>ค้นหา</span>
                </Link>
              </li>
              <li>
                <Link href="/notifications" className={`nav-link ${activePath === "/notifications" ? "active" : ""}`}>
                  <Bell size={22} />
                  <span>การแจ้งเตือน</span>
                  {unreadNotificationsCount > 0 && (
                    <span className="nav-link-badge">{unreadNotificationsCount}</span>
                  )}
                </Link>
              </li>
              <li>
                <Link href="/messages" className={`nav-link ${activePath.startsWith("/messages") ? "active" : ""}`}>
                  <MessageSquare size={22} />
                  <span>ข้อความ</span>
                  {unreadMessagesCount > 0 && (
                    <span className="nav-link-badge">{unreadMessagesCount}</span>
                  )}
                </Link>
              </li>
              <li>
                <Link href={`/profile/${currentUsername}`} className={`nav-link ${activePath.startsWith("/profile") ? "active" : ""}`}>
                  <User size={22} />
                  <span>โปรไฟล์</span>
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>

      {currentUsername && (
        <div className="user-profile-badge glass-card">
          {currentAvatarUrl && (
            <img src={currentAvatarUrl} alt="Avatar" className="avatar avatar-sm" />
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1, overflow: "hidden" }}>
            <span style={{ fontWeight: 600, fontSize: "0.95rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {currentDisplayName}
            </span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              @{currentUsername}
            </span>
          </div>
          <form action={logoutUser}>
            <button type="submit" className="btn-icon" title="ออกจากระบบ" style={{ color: "var(--danger-color)" }}>
              <LogOut size={18} />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
