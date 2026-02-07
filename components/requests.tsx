"use client";

import React, { useEffect, useState } from "react";

export type UserType = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
};

interface PendingRequest {
  requester: string;
  receiver: string;
  status: "pending" | "accepted";
}

interface RequestUser {
  userId: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  bio?: string;
}

interface RequestsProps {
  user: UserType | null;
}

const Requests: React.FC<RequestsProps> = ({ user }) => {
  const [requests, setRequests] = useState<RequestUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchRequests = async () => {
      setLoading(true);
      try {
        const [resUsers, resPending] = await Promise.all([
          fetch("/api/users"),
          fetch(`/api/connections/${user.id}/pending`),
        ]);

        const allUsers: RequestUser[] = await resUsers.json();
        const pending: PendingRequest[] = await resPending.json();

        const requesterIds = new Set(pending.map(p => p.requester));
        const requesters = allUsers.filter(u => requesterIds.has(u.userId));

        setRequests(requesters);
      } catch (err) {
        console.error("Error fetching requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [user]);

  if (!user) return <p>Please log in to see connection requests.</p>;
  if (loading) return <p>Loading connection requests...</p>;

  const handleAccept = async (requesterId: string) => {
    try {
      const res = await fetch(`/api/connections/${requesterId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiver: user.id }),
      });
      if (!res.ok) {
        throw new Error("Failed to accept request");
      }
      setRequests(prev => prev.filter(r => r.userId !== requesterId));
    } catch (err) {
      console.error("Error accepting request:", err);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold mb-2">Connection Requests</h2>
      {requests.length === 0 && (
        <p className="text-sm text-gray-500">No pending requests.</p>
      )}
      {requests.map(u => (
        <div
          key={u.userId}
          className="flex items-center justify-between p-3 border rounded hover:shadow-md transition"
        >
          <div className="flex items-center gap-3">
            <img
              src={u.profilePhoto || "/default-profile.png"}
              alt={`${u.firstName} ${u.lastName}`}
              className="w-12 h-12 rounded-full object-cover border"
            />
            <div>
              <p className="font-medium">
                {u.firstName} {u.lastName}
              </p>
              {u.bio && <p className="text-sm text-gray-500">{u.bio}</p>}
            </div>
          </div>
          <button
            className="px-3 py-1 bg-green-500 text-white rounded"
            onClick={() => handleAccept(u.userId)}
          >
            Accept
          </button>
        </div>
      ))}
    </div>
  );
};

export default Requests;
