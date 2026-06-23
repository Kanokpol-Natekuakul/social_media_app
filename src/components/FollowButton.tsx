"use client";

import { useTransition } from "react";
import { toggleFollowAction } from "@/app/actions";

interface FollowButtonProps {
  userId: string;
  isFollowing: boolean;
}

export default function FollowButton({ userId, isFollowing }: FollowButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleFollow = () => {
    startTransition(async () => {
      await toggleFollowAction(userId);
    });
  };

  return (
    <button
      onClick={handleFollow}
      disabled={isPending}
      className={`btn-follow ${isFollowing ? "following" : ""}`}
    >
      {isPending ? "..." : isFollowing ? "ติดตามแล้ว" : "ติดตาม"}
    </button>
  );
}
