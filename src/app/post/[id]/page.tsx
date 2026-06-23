import { getCurrentUser, getUnreadNotificationsCount, getUnreadMessagesCount } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import PostCard from "@/components/PostCard";
import CreateComment from "@/components/CreateComment";
import CommentCard from "@/components/CommentCard";
import RightSidebar from "@/components/RightSidebar";
import { getTrendingHashtags } from "@/lib/trends";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface PostDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const { id } = await params;

  // Get post details
  const post = await db.post.findUnique({
    where: { id },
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
      comments: {
        include: {
          author: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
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
  });

  if (!post) {
    notFound();
  }

  // Get followed user IDs for RightSidebar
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
  const unreadCount = await getUnreadNotificationsCount(currentUser.id);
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
        activePath="/"
        unreadNotificationsCount={unreadCount}
        unreadMessagesCount={unreadDMsCount}
      />

      <main className="main-feed">
        <header className="feed-header glass-card" style={{ borderRadius: "var(--radius-md) var(--radius-md) 0 0", borderBottom: "none", gap: "16px", justifyContent: "flex-start" }}>
          <Link href="/" className="btn-icon" style={{ color: "var(--text-primary)" }} title="กลับ">
            <ArrowLeft size={20} />
          </Link>
          <h2>โพสต์</h2>
        </header>

        <PostCard post={post} currentUserId={currentUser.id} />

        <CreateComment postId={post.id} avatarUrl={currentUser.profile?.avatarUrl || ""} />

        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "8px" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, padding: "0 8px" }}>ความคิดเห็น ({post.comments.length})</h3>
          
          {post.comments.length === 0 ? (
            <div className="glass-card" style={{ padding: "30px", textAlign: "center", color: "var(--text-muted)" }}>
              <p>ยังไม่มีความคิดเห็น มาร่วมพูดคุยเป็นคนแรกกันเลย!</p>
            </div>
          ) : (
            (() => {
              const rootComments = post.comments.filter(c => !c.parentId);
              const repliesMap = new Map<string, typeof post.comments>();
              post.comments.forEach(c => {
                if (c.parentId) {
                  const arr = repliesMap.get(c.parentId) || [];
                  arr.push(c);
                  repliesMap.set(c.parentId, arr);
                }
              });

              return rootComments.map((comment) => (
                <CommentCard
                  key={comment.id}
                  comment={comment}
                  postId={post.id}
                  currentUserId={currentUser.id}
                  postAuthorId={post.authorId}
                  currentUserAvatarUrl={currentUser.profile?.avatarUrl || ""}
                  replies={repliesMap.get(comment.id) || []}
                />
              ));
            })()
          )}
        </div>
      </main>

      <RightSidebar suggestions={suggestions} followingIds={followedIds} trends={trends} />
    </div>
  );
}
