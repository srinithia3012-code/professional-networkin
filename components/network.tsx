"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export type UserType = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
};

export interface UserWithStatus {
  userId: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string; // profile photo URL
  bio?: string;
  status: "connected" | "pending" | "not_connected" | "sending";
}

interface NetworkProps {
  user: UserType | null;
}

const Network: React.FC<NetworkProps> = ({ user }) => {
  const [users, setUsers] = useState<UserWithStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!user) return;

    const fetchUsers = async () => {
      setLoading(true);
      try {
        const [resUsers, resPending, resConnections] = await Promise.all([
          fetch("/api/users"),
          fetch(`/api/connections/${user.id}/pending`),
          fetch(`/api/connections/${user.id}`),
        ]);

        const allUsers: UserWithStatus[] = await resUsers.json();
        const pending: { requester: string; receiver: string }[] = await resPending.json();
        const connections: { requester: string; receiver: string }[] = await resConnections.json();

        const otherUsers = allUsers.filter(u => u.userId !== user.id);

        const mapped: UserWithStatus[] = otherUsers.map(u => {
          const isConnected = connections.some(
            c => c.requester === u.userId || c.receiver === u.userId
          );
          const isPending = pending.some(p => p.requester === u.userId);

          return {
            ...u,
            status: isConnected ? "connected" : isPending ? "pending" : "not_connected",
          };
        });

        setUsers(mapped);
      } catch (err) {
        console.error("Error fetching users/connections:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user]);

  if (!user) return <p>Please log in to see your network.</p>;
  if (loading) return <p>Loading people you may know...</p>;

  const handleConnect = async (targetUserId: string) => {
    // Optimistically mark as pending
    setUsers(prev =>
      prev.map(u =>
        u.userId === targetUserId ? { ...u, status: "pending" } : u
      )
    );

    try {
      const res = await fetch(`/api/connections/${targetUserId}/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requester: user.id, receiver: targetUserId }),
      });
      if (!res.ok) {
        throw new Error("Failed to send connection request");
      }
    } catch (err) {
      console.error("Error sending connection request:", err);
      setUsers(prev =>
        prev.map(u =>
          u.userId === targetUserId ? { ...u, status: "not_connected" } : u
        )
      );
    }
  };

  const handleAccept = async (requesterId: string) => {
    try {
      const res = await fetch(`/api/connections/${requesterId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiver: user?.id }),
      });
      if (!res.ok) {
        throw new Error("Failed to accept request");
      }
      setUsers(prev =>
        prev.map(u =>
          u.userId === requesterId ? { ...u, status: "connected" } : u
        )
      );
    } catch (err) {
      console.error("Error accepting request:", err);
    }
  };

  const handleIgnore = async (requesterId: string) => {
    try {
      const res = await fetch(`/api/connections/${requesterId}/ignore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiver: user?.id }),
      });
      if (!res.ok) {
        throw new Error("Failed to ignore request");
      }
      setUsers(prev =>
        prev.map(u =>
          u.userId === requesterId ? { ...u, status: "not_connected" } : u
        )
      );
    } catch (err) {
      console.error("Error ignoring request:", err);
    }
  };

  const handleMessage = async (targetUserId: string) => {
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

  const connectedUsers = users.filter(u => u.status === "connected");
  const suggestionUsers = users.filter(u => u.status !== "connected");
  const pendingUsers = users.filter(u => u.status === "pending");
  const suggestionsWithoutPending = users.filter(u => u.status === "not_connected");

  return (
    <div className="space-y-6">
      <div className="bg-white border rounded-lg">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h2 className="text-base font-semibold">Manage my network</h2>
          <span className="text-xs text-gray-500">{connectedUsers.length} connections</span>
        </div>
        <div className="p-4 grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center justify-between rounded border px-3 py-2">
            <span>Connections</span>
            <span className="text-gray-500">{connectedUsers.length}</span>
          </div>
          <div className="flex items-center justify-between rounded border px-3 py-2">
            <span>Pending</span>
            <span className="text-gray-500">{pendingUsers.length}</span>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-lg">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h2 className="text-base font-semibold">Invitations</h2>
          <span className="text-xs text-gray-500">{pendingUsers.length} received</span>
        </div>
        <div className="p-4 space-y-3">
          {pendingUsers.length === 0 && (
            <p className="text-sm text-gray-500">No invitations right now.</p>
          )}
        {pendingUsers.map(u => (
            <div key={u.userId} className="flex items-center justify-between">
              <a href={`/profile/${u.userId}`} className="flex items-center gap-3">
                <img
                  src={u.profilePhoto || "/default-profile.png"}
                  alt={`${u.firstName} ${u.lastName}`}
                  className="w-12 h-12 rounded-full object-cover border"
                />
                <div>
                  <p className="text-sm font-semibold">{u.firstName} {u.lastName}</p>
                  {u.bio && <p className="text-xs text-gray-500">{u.bio}</p>}
                </div>
              </a>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-1 text-sm rounded bg-blue-600 text-white"
                  onClick={() => handleAccept(u.userId)}
                >
                  Accept
                </button>
                <button
                  className="px-3 py-1 text-sm rounded border text-gray-600"
                  onClick={() => handleIgnore(u.userId)}
                >
                  Ignore
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-lg">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h2 className="text-base font-semibold">People you may know</h2>
          <span className="text-xs text-gray-500">{suggestionsWithoutPending.length} suggestions</span>
        </div>
        <div className="p-4 grid gap-4 sm:grid-cols-2">
          {suggestionsWithoutPending.length === 0 && (
            <p className="text-sm text-gray-500">No suggestions right now.</p>
          )}
          {suggestionsWithoutPending.map(u => (
            <div key={u.userId} className="border rounded-lg p-4 flex flex-col gap-3">
              <a href={`/profile/${u.userId}`} className="flex items-center gap-3">
                <img
                  src={u.profilePhoto || "/default-profile.png"}
                  alt={`${u.firstName} ${u.lastName}`}
                  className="w-14 h-14 rounded-full object-cover border"
                />
                <div>
                  <p className="text-sm font-semibold">{u.firstName} {u.lastName}</p>
                  {u.bio && <p className="text-xs text-gray-500">{u.bio}</p>}
                </div>
              </a>
              <div>
                {u.status === "not_connected" && (
                  <button
                    className="w-full px-3 py-2 text-sm border rounded-full text-blue-600 border-blue-600 hover:bg-blue-50"
                    onClick={() => handleConnect(u.userId)}
                  >
                    Connect
                  </button>
                )}
                {u.status === "sending" && (
                  <button className="w-full px-3 py-2 text-sm border rounded-full bg-gray-100 text-gray-500" disabled>
                    Sending...
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-lg">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h2 className="text-base font-semibold">My connections</h2>
          <span className="text-xs text-gray-500">{connectedUsers.length} total</span>
        </div>
        <div className="p-4 space-y-3">
          {connectedUsers.length === 0 && (
            <p className="text-sm text-gray-500">No connections yet.</p>
          )}
          {connectedUsers.map(u => (
            <div key={u.userId} className="flex items-center justify-between">
              <a href={`/profile/${u.userId}`} className="flex items-center gap-3">
                <img
                  src={u.profilePhoto || "/default-profile.png"}
                  alt={`${u.firstName} ${u.lastName}`}
                  className="w-12 h-12 rounded-full object-cover border"
                />
                <div>
                  <p className="text-sm font-semibold">{u.firstName} {u.lastName}</p>
                  {u.bio && <p className="text-xs text-gray-500">{u.bio}</p>}
                </div>
              </a>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-1 text-sm rounded border text-blue-600 border-blue-600 hover:bg-blue-50"
                  onClick={() => handleMessage(u.userId)}
                >
                  Message
                </button>
                <button className="px-3 py-1 text-sm border rounded bg-gray-100 text-gray-500" disabled>
                  Connected
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Network;
