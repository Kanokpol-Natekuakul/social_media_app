import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";
import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import { getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTrendingHashtags } from "@/lib/trends";

export const metadata = {
  title: "ตั้งค่า - Nebula",
  description: "จัดการบัญชี ข้อมูลส่วนตัว และการตั้งค่าต่าง ๆ บน Nebula Social",
};

export default async function SettingsPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  // Get followed user IDs for RightSidebar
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
  const unreadNotifications = await getUnreadNotificationsCount(currentUser.id);
  const unreadMessages = await getUnreadMessagesCount(currentUser.id);

  return (
    <div className="layout-container messages-layout">
      <Sidebar
        currentUsername={currentUser.username}
        currentDisplayName={currentUser.profile?.displayName || currentUser.username}
        currentAvatarUrl={currentUser.profile?.avatarUrl || ""}
        activePath="/settings"
        unreadNotificationsCount={unreadNotifications}
        unreadMessagesCount={unreadMessages}
      />
      
      <main className="main-feed" style={{ padding: "24px 0" }}>
        <SettingsClient user={currentUser} />
      </main>
    </div>
  );
}
