"use client";

import { useState } from "react";
import EditProfileModal from "./EditProfileModal";

interface EditProfileButtonProps {
  displayName: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
}

export default function EditProfileButton({ displayName, bio, avatarUrl, coverUrl }: EditProfileButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn-secondary"
        style={{ fontSize: "0.85rem", padding: "8px 16px", borderRadius: "var(--radius-sm)" }}
      >
        แก้ไขโปรไฟล์
      </button>

      {isOpen && (
        <EditProfileModal
          initialDisplayName={displayName}
          initialBio={bio}
          initialAvatarUrl={avatarUrl}
          initialCoverUrl={coverUrl}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
