"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Home, User, LogOut, Compass, Bell, Search, MessageSquare, Bookmark, Settings, Menu, X } from "lucide-react";
import { logoutUser } from "@/app/actions";

interface SidebarProps {
  currentUsername?: string;
  currentDisplayName?: string;
  currentAvatarUrl?: string;
  activePath?: string;
  unreadNotificationsCount?: number;
  unreadMessagesCount?: number;
  hideMobileNav?: boolean;
}

export default function Sidebar({
  currentUsername,
  currentDisplayName,
  currentAvatarUrl,
  activePath = "/",
  unreadNotificationsCount = 0,
  unreadMessagesCount = 0,
  hideMobileNav = false,
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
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
                <Link href="/bookmarks" className={`nav-link ${activePath === "/bookmarks" ? "active" : ""}`}>
                  <Bookmark size={22} />
                  <span>รายการบันทึก</span>
                </Link>
              </li>
              <li>
                <Link href="/settings" className={`nav-link ${activePath === "/settings" ? "active" : ""}`}>
                  <Settings size={22} />
                  <span>ตั้งค่า</span>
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
            <Image src={currentAvatarUrl} alt="Avatar" className="avatar avatar-sm user-profile-avatar" width={36} height={36} unoptimized />
          )}
          <div className="user-profile-details" style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1, overflow: "hidden" }}>
            <span style={{ fontWeight: 600, fontSize: "0.95rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {currentDisplayName}
            </span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              @{currentUsername}
            </span>
          </div>
          <form action={logoutUser} className="user-profile-logout">
            <button type="submit" className="btn-icon" title="ออกจากระบบ" style={{ color: "var(--danger-color)" }}>
              <LogOut size={18} />
            </button>
          </form>
        </div>
      )}
    </aside>

    {/* Bottom Mobile Navigation */}
    {!hideMobileNav && (
      <nav className="mobile-nav">
        <Link href="/" className={`mobile-nav-link ${activePath === "/" ? "active" : ""}`}>
          <Home size={20} />
          <span>หน้าแรก</span>
        </Link>
        <Link href="/explore" className={`mobile-nav-link ${activePath === "/explore" ? "active" : ""}`}>
          <Compass size={20} />
          <span>สำรวจ</span>
        </Link>
        {currentUsername ? (
          <>
            <Link href="/notifications" className={`mobile-nav-link ${activePath === "/notifications" ? "active" : ""}`} style={{ position: "relative" }}>
              <Bell size={20} />
              <span>แจ้งเตือน</span>
              {unreadNotificationsCount > 0 && (
                <span className="nav-link-badge" style={{ position: "absolute", top: "-4px", right: "8px", width: "16px", height: "16px", fontSize: "0.65rem", margin: 0 }}>
                  {unreadNotificationsCount}
                </span>
              )}
            </Link>
            <Link href="/messages" className={`mobile-nav-link ${activePath.startsWith("/messages") ? "active" : ""}`} style={{ position: "relative" }}>
              <MessageSquare size={20} />
              <span>ข้อความ</span>
              {unreadMessagesCount > 0 && (
                <span className="nav-link-badge" style={{ position: "absolute", top: "-4px", right: "8px", width: "16px", height: "16px", fontSize: "0.65rem", margin: 0 }}>
                  {unreadMessagesCount}
                </span>
              )}
            </Link>
            <button 
              type="button" 
              onClick={() => setIsOpen(true)} 
              className={`mobile-nav-link ${isOpen || activePath === "/settings" || activePath === "/bookmarks" || activePath.startsWith("/profile") ? "active" : ""}`}
              style={{ background: "none", border: "none", cursor: "pointer", outline: "none" }}
            >
              <Menu size={20} />
              <span>เมนู</span>
            </button>
          </>
        ) : (
          <Link href="/login" className="mobile-nav-link">
            <User size={20} />
            <span>เข้าสู่ระบบ</span>
          </Link>
        )}
      </nav>
    )}

    {/* Mobile Drawer Overlay */}
    {isOpen && (
      <div 
        className="mobile-drawer-overlay"
        onClick={() => setIsOpen(false)}
      >
        <div 
          className="mobile-drawer glass-card"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="mobile-drawer-header">
            <h3>เมนูเพิ่มเติม</h3>
            <button className="btn-icon" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </header>
          
          <div className="mobile-drawer-user-info">
            {currentAvatarUrl && (
              <Image src={currentAvatarUrl} alt="Avatar" className="avatar avatar-md" style={{ border: "2px solid var(--border-color)" }} width={48} height={48} unoptimized />
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px", textAlign: "left" }}>
              <span style={{ fontWeight: 600, fontSize: "1.1rem" }}>{currentDisplayName}</span>
              <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>@{currentUsername}</span>
            </div>
          </div>
          
          <ul className="mobile-drawer-menu">
            <li>
              <Link href={`/profile/${currentUsername}`} className="mobile-drawer-link" onClick={() => setIsOpen(false)}>
                <User size={20} style={{ color: "var(--accent-color)" }} />
                <span>โปรไฟล์ของคุณ</span>
              </Link>
            </li>
            <li>
              <Link href="/bookmarks" className="mobile-drawer-link" onClick={() => setIsOpen(false)}>
                <Bookmark size={20} style={{ color: "var(--accent-color)" }} />
                <span>รายการบันทึก</span>
              </Link>
            </li>
            <li>
              <Link href="/settings" className="mobile-drawer-link" onClick={() => setIsOpen(false)}>
                <Settings size={20} style={{ color: "var(--accent-color)" }} />
                <span>การตั้งค่า</span>
              </Link>
            </li>
            <li style={{ marginTop: "12px", borderTop: "1px solid var(--border-color)", paddingTop: "12px" }}>
              <form action={logoutUser}>
                <button type="submit" className="mobile-drawer-link" style={{ width: "100%", border: "none", background: "none", color: "var(--danger-color)", cursor: "pointer", textAlign: "left", display: "flex", gap: "16px", alignItems: "center" }}>
                  <LogOut size={20} />
                  <span>ออกจากระบบ</span>
                </button>
              </form>
            </li>
          </ul>
        </div>
      </div>
    )}
    </>
  );
}
