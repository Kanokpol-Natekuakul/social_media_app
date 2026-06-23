import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ChatWindow from "@/components/ChatWindow";
import Link from "next/link";
import { MessageSquare, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface MessageDetailPageProps {
  params: Promise<{ userId: string }>;
}

export default async function MessageDetailPage({ params }: MessageDetailPageProps) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const { userId } = await params;
  const myId = currentUser.id;

  // 1. Get the recipient info
  const recipient = await db.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });

  if (!recipient) {
    notFound();
  }

  // 2. Mark incoming messages from this recipient as read
  await db.message.updateMany({
    where: {
      senderId: userId,
      receiverId: myId,
      read: false,
    },
    data: {
      read: true,
    },
  });

  // 3. Fetch all messages involving the current user to build the left contacts list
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

  // Fetch active contacts profiles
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

  // 4. Fetch the message list for the chat thread
  const chatMessages = await db.message.findMany({
    where: {
      OR: [
        { senderId: myId, receiverId: userId },
        { senderId: userId, receiverId: myId }
      ]
    },
    orderBy: { createdAt: "asc" }
  });

  // 5. Sidebar data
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
          <header style={{ padding: "20px", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
            <Link href="/messages" style={{ color: "inherit", display: "inline-flex" }}>
              <ArrowLeft size={20} />
            </Link>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
              <MessageSquare size={20} style={{ color: "var(--accent-color)" }} />
              <span>ข้อความ</span>
            </h2>
          </header>

          <div style={{ flex: 1, overflowY: "auto", padding: "12px 8px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {activeChats.length === 0 ? (
              <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                ยังไม่มีการสนทนาที่กำลังใช้งานอยู่
              </div>
            ) : (
              activeChats.map((chat) => {
                const isActive = chat.id === userId;
                return (
                  <Link
                    key={chat.id}
                    href={`/messages/${chat.id}`}
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <div className={`contact-item ${isActive ? "active" : ""}`}>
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
                          <span style={{ fontSize: "0.8rem", color: isActive ? "var(--text-primary)" : "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1 }}>
                            {chat.lastMessage ? chat.lastMessage.content : "เริ่มแชทเลย"}
                          </span>
                          {chat.unreadCount > 0 && !isActive && (
                            <span className="nav-link-badge" style={{ margin: 0, flexShrink: 0 }}>
                              {chat.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* Right Chat Pane - Actual Thread Chat */}
        <div style={{ height: "100%" }}>
          <ChatWindow
            initialMessages={chatMessages}
            currentUserId={myId}
            recipient={{
              id: recipient.id,
              username: recipient.username,
              displayName: recipient.profile?.displayName || recipient.username,
              avatarUrl: recipient.profile?.avatarUrl || "",
            }}
          />
        </div>
      </main>
    </div>
  );
}
