"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface ProfileActionsProps {
  targetUserId: string;
}

const ProfileActions: React.FC<ProfileActionsProps> = ({ targetUserId }) => {
  const router = useRouter();

  const handleMessage = async () => {
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: targetUserId }),
      });
      const convo = await res.json();
      if (!res.ok) {
        throw new Error(convo?.error || "Failed to start conversation");
      }
      router.push(`/messages?c=${convo._id}`);
    } catch (err) {
      console.error("Error starting conversation:", err);
    }
  };

  return (
    <button
      className="px-4 py-2 text-sm rounded-full border border-blue-600 text-blue-600 hover:bg-blue-50"
      onClick={handleMessage}
    >
      Message
    </button>
  );
};

export default ProfileActions;
