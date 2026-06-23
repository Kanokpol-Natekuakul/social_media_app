import crypto from "crypto";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return hash === originalHash;
}

export async function createSession(userId: string): Promise<string> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  const session = await db.session.create({
    data: {
      userId,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set("session_id", session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return session.id;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("session_id")?.value;

  if (sessionId) {
    try {
      await db.session.delete({
        where: { id: sessionId },
      });
    } catch (e) {
      // Ignore if already deleted
    }
    cookieStore.delete("session_id");
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("session_id")?.value;

  if (!sessionId) return null;

  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: {
      user: {
        include: {
          profile: true,
        },
      },
    },
  });

  if (!session) return null;

  if (new Date() > session.expiresAt) {
    try {
      await db.session.delete({ where: { id: sessionId } });
    } catch (e) {}
    cookieStore.delete("session_id");
    return null;
  }

  return session.user;
}

export async function getUnreadNotificationsCount(userId: string): Promise<number> {
  try {
    return await db.notification.count({
      where: { userId, read: false },
    });
  } catch (err) {
    console.error("Error counting unread notifications:", err);
    return 0;
  }
}

export async function getUnreadMessagesCount(userId: string): Promise<number> {
  try {
    return await db.message.count({
      where: { receiverId: userId, read: false },
    });
  } catch (err) {
    console.error("Error counting unread messages:", err);
    return 0;
  }
}

