"use server";

import { db } from "@/lib/db";
import { hashPassword, verifyPassword, createSession, destroySession, getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Generate local inline SVG avatar
function generateAvatar(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  const color1 = `hsl(${hue}, 70%, 45%)`;
  const color2 = `hsl(${(hue + 60) % 360}, 75%, 55%)`;
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <defs>
      <linearGradient id="grad-${hue}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${color1}" />
        <stop offset="100%" style="stop-color:${color2}" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="50" fill="url(#grad-${hue})" />
    <text x="50" y="55" font-family="'Outfit', system-ui, sans-serif" font-size="36" font-weight="700" fill="white" text-anchor="middle" dominant-baseline="middle">
      ${username.substring(0, 2).toUpperCase()}
    </text>
  </svg>`;
  
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export async function registerUser(prevState: any, formData: FormData) {
  const username = formData.get("username")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();
  const displayName = formData.get("displayName")?.toString().trim() || username;

  if (!username || !email || !password) {
    return { error: "กรุณากรอกข้อมูลให้ครบถ้วน" };
  }

  if (username.length < 3) {
    return { error: "ชื่อผู้ใช้ต้องมีความยาวอย่างน้อย 3 ตัวอักษร" };
  }

  if (password.length < 6) {
    return { error: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
  }

  try {
    // Check existing
    const existingUser = await db.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return { error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว" };
      }
      return { error: "อีเมลนี้ถูกใช้งานแล้ว" };
    }

    // Hash password
    const passwordHash = hashPassword(password);

    // Create user and profile
    const avatarUrl = generateAvatar(username);
    const user = await db.user.create({
      data: {
        username,
        email,
        passwordHash,
        profile: {
          create: {
            displayName: displayName || username,
            bio: "สวัสดี! ฉันเป็นผู้ใช้ใหม่ของ Nebula",
            avatarUrl,
          },
        },
      },
    });

    // Create Session
    await createSession(user.id);
  } catch (err: any) {
    console.error(err);
    return { error: "เกิดข้อผิดพลาดของระบบ กรุณาลองใหม่อีกครั้ง" };
  }

  redirect("/");
}

export async function loginUser(prevState: any, formData: FormData) {
  const usernameOrEmail = formData.get("usernameOrEmail")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!usernameOrEmail || !password) {
    return { error: "กรุณากรอกข้อมูลให้ครบถ้วน" };
  }

  try {
    const user = await db.user.findFirst({
      where: {
        OR: [{ username: usernameOrEmail }, { email: usernameOrEmail }],
      },
    });

    if (!user) {
      return { error: "ชื่อผู้ใช้ อีเมล หรือรหัสผ่านไม่ถูกต้อง" };
    }

    const isValid = verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return { error: "ชื่อผู้ใช้ อีเมล หรือรหัสผ่านไม่ถูกต้อง" };
    }

    // Create Session
    await createSession(user.id);
  } catch (err: any) {
    console.error(err);
    return { error: "เกิดข้อผิดพลาดของระบบ กรุณาลองใหม่อีกครั้ง" };
  }

  redirect("/");
}

export async function logoutUser() {
  await destroySession();
  redirect("/login");
}

export async function createPostAction(content: string, imageUrl?: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  const cleanContent = content.trim();
  if (!cleanContent && !imageUrl) {
    return { error: "กรุณากรอกข้อความหรือแนบรูปภาพที่จะโพสต์" };
  }

  if (cleanContent.length > 280) {
    return { error: "โพสต์ต้องไม่เกิน 280 ตัวอักษร" };
  }

  try {
    // Extract hashtags matching English/Thai alphanumeric characters (excluding underscores if desired, or matching \w and Thai)
    const hashtagRegex = /#[a-zA-Z0-9_\u0E00-\u0E7F]+/g;
    const hashtagMatches = cleanContent.match(hashtagRegex) || [];
    const uniqueHashtags = Array.from(new Set(hashtagMatches))
      .map((tag) => tag.slice(1)) // Remove '#'
      .filter(Boolean);

    // Upsert all hashtags first
    for (const name of uniqueHashtags) {
      await db.hashtag.upsert({
        where: { name },
        update: {},
        create: { name },
      });
    }

    await db.post.create({
      data: {
        content: cleanContent,
        authorId: currentUser.id,
        imageUrl: imageUrl || null,
        hashtags: {
          create: uniqueHashtags.map((name) => ({
            hashtagName: name,
          })),
        },
      },
    });

    revalidatePath("/");
    revalidatePath("/explore");
    for (const name of uniqueHashtags) {
      revalidatePath(`/hashtag/${name}`);
    }
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถโพสต์ข้อความได้" };
  }
}

export async function toggleLikeAction(postId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  try {
    const post = await db.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      return { error: "ไม่พบโพสต์" };
    }

    const existingLike = await db.reaction.findUnique({
      where: {
        postId_userId_type: {
          postId,
          userId: currentUser.id,
          type: "LIKE",
        },
      },
    });

    if (existingLike) {
      await db.reaction.delete({
        where: { id: existingLike.id },
      });
      // Delete notification
      if (post.authorId !== currentUser.id) {
        await db.notification.deleteMany({
          where: {
            userId: post.authorId,
            notifierId: currentUser.id,
            type: "LIKE",
            postId,
          },
        });
      }
    } else {
      await db.reaction.create({
        data: {
          postId,
          userId: currentUser.id,
          type: "LIKE",
        },
      });
      // Create notification
      if (post.authorId !== currentUser.id) {
        await db.notification.create({
          data: {
            userId: post.authorId,
            notifierId: currentUser.id,
            type: "LIKE",
            postId,
          },
        });
      }
    }

    revalidatePath("/");
    revalidatePath(`/post/${postId}`);
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถกดไลก์ได้" };
  }
}

export async function createCommentAction(postId: string, content: string, parentId?: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  const cleanContent = content.trim();
  if (!cleanContent) {
    return { error: "กรุณากรอกข้อความคอมเมนต์" };
  }

  try {
    const post = await db.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      return { error: "ไม่พบโพสต์" };
    }

    const comment = await db.comment.create({
      data: {
        content: cleanContent,
        postId,
        authorId: currentUser.id,
        parentId: parentId || null,
      },
    });

    // Create notification
    if (parentId) {
      const parentComment = await db.comment.findUnique({
        where: { id: parentId },
        select: { authorId: true },
      });
      if (parentComment && parentComment.authorId !== currentUser.id) {
        await db.notification.create({
          data: {
            userId: parentComment.authorId,
            notifierId: currentUser.id,
            type: "COMMENT",
            postId,
          },
        });
      }
    } else if (post.authorId !== currentUser.id) {
      await db.notification.create({
        data: {
          userId: post.authorId,
          notifierId: currentUser.id,
          type: "COMMENT",
          postId,
        },
      });
    }

    revalidatePath("/");
    revalidatePath(`/post/${postId}`);
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถคอมเมนต์ได้" };
  }
}

export async function toggleFollowAction(userIdToFollow: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  if (currentUser.id === userIdToFollow) {
    return { error: "คุณไม่สามารถติดตามตัวเองได้" };
  }

  try {
    const existingFollow = await db.follow.findUnique({
      where: {
        followerId_followeeId: {
          followerId: currentUser.id,
          followeeId: userIdToFollow,
        },
      },
    });

    if (existingFollow) {
      await db.follow.delete({
        where: {
          followerId_followeeId: {
            followerId: currentUser.id,
            followeeId: userIdToFollow,
          },
        },
      });
      // Delete notification
      await db.notification.deleteMany({
        where: {
          userId: userIdToFollow,
          notifierId: currentUser.id,
          type: "FOLLOW",
        },
      });
    } else {
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followeeId: userIdToFollow,
        },
      });
      // Create notification
      await db.notification.create({
        data: {
          userId: userIdToFollow,
          notifierId: currentUser.id,
          type: "FOLLOW",
        },
      });
    }

    revalidatePath("/");
    // Get username of target
    const targetUser = await db.user.findUnique({ where: { id: userIdToFollow } });
    if (targetUser) {
      revalidatePath(`/profile/${targetUser.username}`);
    }
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถอัปเดตการติดตามได้" };
  }
}

export async function updateProfileAction(displayName: string, bio: string, avatarUrl: string, coverUrl?: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  const cleanDisplayName = displayName.trim();
  const cleanBio = bio.trim();
  const cleanAvatarUrl = avatarUrl.trim();
  const cleanCoverUrl = coverUrl?.trim();

  if (!cleanDisplayName) {
    return { error: "ชื่อแสดง (Display Name) ห้ามว่าง" };
  }

  try {
    await db.profile.update({
      where: { userId: currentUser.id },
      data: {
        displayName: cleanDisplayName,
        bio: cleanBio,
        avatarUrl: cleanAvatarUrl,
        coverUrl: cleanCoverUrl || null,
      },
    });

    revalidatePath(`/profile/${currentUser.username}`);
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถอัปเดตโปรไฟล์ได้" };
  }
}

export async function deletePostAction(postId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  try {
    const post = await db.post.findUnique({
      where: { id: postId },
      include: {
        hashtags: true,
      },
    });

    if (!post) {
      return { error: "ไม่พบโพสต์ที่ต้องการลบ" };
    }

    if (post.authorId !== currentUser.id) {
      return { error: "คุณไม่มีสิทธิ์ลบโพสต์นี้" };
    }

    await db.post.delete({
      where: { id: postId },
    });

    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath(`/profile/${currentUser.username}`);
    
    for (const h of post.hashtags) {
      revalidatePath(`/hashtag/${h.hashtagName}`);
    }

    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "เกิดข้อผิดพลาดในการลบโพสต์" };
  }
}

export async function clearNotificationsAction() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return;
  }

  try {
    await db.notification.deleteMany({
      where: { userId: currentUser.id },
    });
    revalidatePath("/notifications");
    revalidatePath("/");
  } catch (err) {
    console.error(err);
  }
}

export async function sendMessageAction(receiverId: string, content: string, imageUrl?: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) return { error: "ไม่ได้เข้าสู่ระบบ" };

  const cleanContent = content.trim();
  const cleanImageUrl = imageUrl?.trim();

  if (!cleanContent && !cleanImageUrl) {
    return { error: "กรุณากรอกข้อความหรือแนบรูปภาพ" };
  }

  try {
    await db.message.create({
      data: {
        senderId: currentUser.id,
        receiverId,
        content: cleanContent || "",
        imageUrl: cleanImageUrl || null,
      },
    });
    revalidatePath(`/messages/${receiverId}`);
    revalidatePath(`/messages`);
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ส่งข้อความล้มเหลว" };
  }
}

export async function markMessagesAsReadAction(senderId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) return;

  try {
    await db.message.updateMany({
      where: { senderId, receiverId: currentUser.id, read: false },
      data: { read: true },
    });
    revalidatePath(`/messages`);
    revalidatePath(`/messages/${senderId}`);
  } catch (err) {
    console.error(err);
  }
}

export async function toggleBookmarkAction(postId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  try {
    const post = await db.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return { error: "ไม่พบโพสต์" };
    }

    const existingBookmark = await db.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: currentUser.id,
          postId,
        },
      },
    });

    if (existingBookmark) {
      await db.bookmark.delete({
        where: {
          userId_postId: {
            userId: currentUser.id,
            postId,
          },
        },
      });
    } else {
      await db.bookmark.create({
        data: {
          userId: currentUser.id,
          postId,
        },
      });
    }

    revalidatePath("/");
    revalidatePath("/bookmarks");
    revalidatePath(`/post/${postId}`);
    const authorUser = await db.post.findUnique({
      where: { id: postId },
      select: { author: { select: { username: true } } },
    });
    if (authorUser?.author?.username) {
      revalidatePath(`/profile/${authorUser.author.username}`);
    }
    return { success: true, bookmarked: !existingBookmark };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถบันทึกโพสต์ได้" };
  }
}

export async function getPostLikesAction(postId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  try {
    const reactions = await db.reaction.findMany({
      where: {
        postId,
        type: "LIKE",
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const following = await db.follow.findMany({
      where: { followerId: currentUser.id },
      select: { followeeId: true },
    });
    const followedIds = following.map((f) => f.followeeId);

    const users = reactions.map((r) => ({
      id: r.user.id,
      username: r.user.username,
      displayName: r.user.profile?.displayName || r.user.username,
      avatarUrl: r.user.profile?.avatarUrl || "",
      isFollowing: followedIds.includes(r.user.id),
      isSelf: r.user.id === currentUser.id,
    }));

    return { success: true, users };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถดึงข้อมูลผู้ถูกใจได้" };
  }
}

export async function deleteCommentAction(commentId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  try {
    const comment = await db.comment.findUnique({
      where: { id: commentId },
      include: {
        post: {
          select: {
            authorId: true,
            id: true,
          },
        },
      },
    });

    if (!comment) {
      return { error: "ไม่พบความคิดเห็นที่ต้องการลบ" };
    }

    const isCommentAuthor = comment.authorId === currentUser.id;
    const isPostAuthor = comment.post.authorId === currentUser.id;

    if (!isCommentAuthor && !isPostAuthor) {
      return { error: "คุณไม่มีสิทธิ์ลบความคิดเห็นนี้" };
    }

    await db.comment.delete({
      where: { id: commentId },
    });

    revalidatePath(`/post/${comment.post.id}`);
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "เกิดข้อผิดพลาดในการลบความคิดเห็น" };
  }
}

export async function changePasswordAction(prevState: any, formData: FormData) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  const oldPassword = formData.get("oldPassword")?.toString();
  const newPassword = formData.get("newPassword")?.toString();
  const confirmPassword = formData.get("confirmPassword")?.toString();

  if (!oldPassword || !newPassword || !confirmPassword) {
    return { error: "กรุณากรอกข้อมูลให้ครบถ้วน" };
  }

  if (newPassword.length < 6) {
    return { error: "รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
  }

  if (newPassword !== confirmPassword) {
    return { error: "รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน" };
  }

  try {
    const user = await db.user.findUnique({
      where: { id: currentUser.id },
    });

    if (!user) {
      return { error: "ไม่พบข้อมูลผู้ใช้งาน" };
    }

    const isOldValid = verifyPassword(oldPassword, user.passwordHash);
    if (!isOldValid) {
      return { error: "รหัสผ่านเดิมไม่ถูกต้อง" };
    }

    const newPasswordHash = hashPassword(newPassword);
    await db.user.update({
      where: { id: currentUser.id },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    return { success: "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว" };
  } catch (err) {
    console.error(err);
    return { error: "เกิดข้อผิดพลาดของระบบ กรุณาลองใหม่อีกครั้ง" };
  }
}

export async function deleteAccountAction() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { error: "ไม่ได้เข้าสู่ระบบ" };
  }

  try {
    // Delete user from db (which cascades to profile, posts, sessions, etc.)
    await db.user.delete({
      where: { id: currentUser.id },
    });

    // Destroy session cookie
    await destroySession();
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "ไม่สามารถลบบัญชีของคุณได้ในขณะนี้" };
  }
}






