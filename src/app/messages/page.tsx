import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { MessageSquare, Plus, Send } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const myId = currentUser.id;

  // 1. Fetch all messages involving the current user
  const allMessages = await db.message.findMany({
    where: {
      OR: [
        { senderId: myId },
        { receiverId: myId }
      ]
    },
    orderBy: { createdAt: "desc" }
  });

  // Extract unique contact IDs
  const contactIds = Array.from(
    new Set(
      allMessages.map((m: any) => m.senderId === myId ? m.receiverId : m.senderId)
    )
  ) as string[];

  // Fetch contact profiles
  const contacts = await db.user.findMany({
    where: {
      id: { in: contactIds }
    },
    include: {
      profile: true
    }
  });

  // Match messages to contacts to find the last message and unread count
  const activeChats = contacts.map(contact => {
    const conversation = allMessages.filter(
      (m: any) => (m.senderId === myId && m.receiverId === contact.id) ||
                  (m.senderId === contact.id && m.receiverId === myId)
    );

    const lastMessage = conversation[0] || null;
    const unreadCount = conversation.filter(
      (m: any) => m.senderId === contact.id && m.receiverId === myId && !m.read
    ).length;

    return {
      id: contact.id,
      username: contact.username,
      profile: contact.profile,
      lastMessage,
      unreadCount
    };
  }).sort((a, b) => {
    const timeA = a.lastMessage?.createdAt.getTime() || 0;
    const timeB = b.lastMessage?.createdAt.getTime() || 0;
    return timeB - timeA;
  });

  // 2. Fetch following relationships to suggest starting new chats
  const followingList = await db.follow.findMany({
    where: { followerId: myId },
    include: {
      followee: {
        include: {
          profile: true
        }
      }
    }
  });

  const suggestedContacts = followingList
    .map(f => f.followee)
    .filter((s: any) => !contactIds.includes(s.id));

  // 3. Sidebar data
  const unreadCount = await getUnreadNotificationsCount(myId);
  const unreadDMsCount = await getUnreadMessagesCount(myId);

  const formatLastMessageTime = (date: Date) => {
    const today = new Date();
    const isSameDay = date.toDateString() === today.toDateString();
    
    if (isSameDay) {
      return date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
    }
    return date.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
  };

  return (
    <div className="layout-container" style={{ gridTemplateColumns: "260px 1fr" }}>
      <Sidebar
        currentUsername={currentUser.username}
        currentDisplayName={currentUser.profile?.displayName}
        currentAvatarUrl={currentUser.profile?.avatarUrl}
        activePath="/messages"
        unreadNotificationsCount={unreadCount}
        unreadMessagesCount={unreadDMsCount}
      />

      <main style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "20px", height: "calc(100vh - 48px)" }}>
        {/* Left Contacts Pane */}
        <div
          className="glass-card"
          style={{
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            height: "100%",
            borderRadius: "var(--radius-md)",
          }}
        >
          <header style={{ padding: "20px", borderBottom: "1px solid var(--border-color)", flexShrink: 0 }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
              <MessageSquare size={20} style={{ color: "var(--accent-color)" }} />
              <span>ข้อความส่วนตัว</span>
            </h2>
          </header>

          <div style={{ flex: 1, overflowY: "auto", padding: "12px 8px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {activeChats.length === 0 ? (
              <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                ยังไม่มีการสนทนาที่กำลังใช้งานอยู่
              </div>
            ) : (
              activeChats.map((chat) => (
                <Link
                  key={chat.id}
                  href={`/messages/${chat.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div className="contact-item">
                    <img
                      src={chat.profile?.avatarUrl || ""}
                      alt={chat.profile?.displayName || chat.username}
                      className="avatar avatar-sm"
                      style={{ border: "1px solid var(--border-color)", flexShrink: 0 }}
                    />
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <span style={{ fontWeight: 600, fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {chat.profile?.displayName || chat.username}
                        </span>
                        {chat.lastMessage && (
                          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", flexShrink: 0 }}>
                            {formatLastMessageTime(chat.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>
                      
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1 }}>
                          {chat.lastMessage ? chat.lastMessage.content : "เริ่มแชทเลย"}
                        </span>
                        {chat.unreadCount > 0 && (
                          <span className="nav-link-badge" style={{ margin: 0, flexShrink: 0 }}>
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right Chat Pane - Empty State / SUGGESTIONS */}
        <div
          className="glass-card"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px",
            height: "100%",
            borderRadius: "var(--radius-md)",
            textAlign: "center"
          }}
        >
          <div style={{ display: "inline-flex", padding: "20px", borderRadius: "50%", background: "rgba(255, 255, 255, 0.03)", marginBottom: "20px" }}>
            <Send size={40} style={{ color: "var(--text-muted)" }} />
          </div>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "8px" }}>กล่องข้อความส่วนตัว</h3>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", maxWidth: "320px", marginBottom: "24px", lineHeight: "1.4" }}>
            เลือกเพื่อนจากการสนทนาเดิม หรือเริ่มสนทนาใหม่กับคนที่คุณติดตามอยู่ด้านล่างนี้
          </p>

          {suggestedContacts.length > 0 && (
            <div style={{ width: "100%", maxWidth: "380px" }}>
              <h4 style={{ fontSize: "0.9rem", color: "var(--accent-color)", fontWeight: 600, textAlign: "left", marginBottom: "12px", paddingLeft: "8px" }}>
                เริ่มแชทใหม่กับคนที่คุณกำลังติดตาม
              </h4>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "200px", overflowY: "auto", paddingRight: "4px" }}>
                {suggestedContacts.map(user => (
                  <div
                    key={user.id}
                    className="glass-card"
                    style={{
                      padding: "10px 14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      background: "rgba(255, 255, 255, 0.02)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <img
                        src={user.profile?.avatarUrl}
                        alt={user.profile?.displayName}
                        className="avatar avatar-sm"
                        style={{ width: "30px", height: "30px" }}
                      />
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                        <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{user.profile?.displayName || user.username}</span>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>@{user.username}</span>
                      </div>
                    </div>
                    
                    <Link href={`/messages/${user.id}`} className="btn-primary" style={{ padding: "6px 12px", fontSize: "0.8rem", borderRadius: "8px", textDecoration: "none" }}>
                      <Plus size={14} style={{ marginRight: "4px" }} />
                      <span>แชท</span>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
