"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export type UserType = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
};

interface AppUser {
  userId: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  bio?: string;
  email?: string;
}

interface Conversation {
  _id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageAt?: string;
}

interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageUrl?: string;
  postId?: string | null;
  createdAt: string;
}

interface MessagesProps {
  user: UserType | null;
}

const Messages: React.FC<MessagesProps> = ({ user }) => {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [imageData, setImageData] = useState<string | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const [search, setSearch] = useState("");

  const searchParams = useSearchParams();

  useEffect(() => {
    if (!user) return;

    const boot = async () => {
      setLoading(true);
      try {
        const [resUsers, resConvos] = await Promise.all([
          fetch("/api/users"),
          fetch("/api/messages/conversations"),
        ]);

        const allUsers: AppUser[] = await resUsers.json();
        const convos: Conversation[] = await resConvos.json();

        setUsers(allUsers);
        setConversations(convos);

        const requested = searchParams.get("c");
        if (requested) {
          setActiveId(requested);
        } else if (convos.length > 0) {
          setActiveId(convos[0]._id);
        }
      } catch (err) {
        console.error("Error loading messages:", err);
      } finally {
        setLoading(false);
      }
    };

    boot();
  }, [user, searchParams]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/messages/seen", { method: "POST" }).catch(() => {});
  }, [user, activeId]);

  useEffect(() => {
    if (!activeId || !user) return;

    const loadMessages = async () => {
      try {
        const res = await fetch(`/api/messages/conversations/${activeId}/messages`);
        const data: Message[] = await res.json();
        setMessages(data);
      } catch (err) {
        console.error("Error loading conversation:", err);
      }
    };

    loadMessages();
  }, [activeId, user]);

  const userById = useMemo(() => {
    return new Map(users.map(u => [u.userId, u]));
  }, [users]);

  const conversationTitle = (c: Conversation) => {
    const otherId = c.participants.find(p => p !== user?.id);
    const other = otherId ? userById.get(otherId) : null;
    return other ? `${other.firstName} ${other.lastName}` : "Unknown";
  };

  const filteredUsers = users.filter(
    u =>
      u.userId !== user?.id &&
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  const startConversation = async (otherUserId: string) => {
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId }),
      });
      const convo: Conversation = await res.json();
      setConversations(prev => {
        const exists = prev.find(c => c._id === convo._id);
        return exists ? prev : [convo, ...prev];
      });
      setActiveId(convo._id);
      setSearch("");
    } catch (err) {
      console.error("Error starting conversation:", err);
    }
  };

  const sendMessage = async () => {
    if (!activeId) return;
    if (!text.trim() && !imageData) return;

    const body = text.trim();
    const image = imageData;
    setText("");
    setImageData(null);

    const optimistic: Message = {
      _id: `tmp-${Date.now()}`,
      conversationId: activeId,
      senderId: user?.id || "",
      text: body,
      imageUrl: image || "",
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, optimistic]);

    try {
      const res = await fetch(`/api/messages/conversations/${activeId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: body, image }),
      });
      const saved: Message = await res.json();
      setMessages(prev => prev.map(m => (m._id === optimistic._id ? saved : m)));

      const previewText = body || "Sent an image";
      setConversations(prev =>
        prev.map(c =>
          c._id === activeId
            ? { ...c, lastMessage: previewText, lastMessageAt: new Date().toISOString() }
            : c
        )
      );
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  if (!user) return <p>Please log in to use messaging.</p>;
  if (loading) return <p>Loading messages...</p>;

  return (
    <div className="bg-white border rounded-lg h-[70vh] flex">
      <div className="w-1/3 border-r">
        <div className="p-4 border-b">
          <h2 className="text-base font-semibold">Messaging</h2>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Start a new message..."
            className="mt-3 w-full text-sm border rounded px-3 py-2"
          />
          {search && (
            <div className="mt-2 max-h-48 overflow-auto border rounded">
              {filteredUsers.length === 0 && (
                <p className="text-xs text-gray-500 p-3">No users found.</p>
              )}
              {filteredUsers.map(u => (
                <button
                  key={u.userId}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                  onClick={() => startConversation(u.userId)}
                >
                  {u.firstName} {u.lastName}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="overflow-auto h-full">
          {conversations.length === 0 && (
            <p className="text-sm text-gray-500 p-4">No conversations yet.</p>
          )}
          {conversations.map(c => (
            <button
              key={c._id}
              onClick={() => setActiveId(c._id)}
              className={`w-full text-left px-4 py-3 border-b hover:bg-gray-50 ${
                activeId === c._id ? "bg-gray-50" : ""
              }`}
            >
              <p className="text-sm font-semibold">{conversationTitle(c)}</p>
              <p className="text-xs text-gray-500 truncate">
                {c.lastMessage || "No messages yet"}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b">
          <h3 className="text-sm font-semibold">
            {activeId
              ? conversationTitle(conversations.find(c => c._id === activeId) || conversations[0])
              : "Select a conversation"}
          </h3>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-3">
          {activeId && messages.length === 0 && (
            <p className="text-sm text-gray-500">No messages yet.</p>
          )}
          {messages.map(m => (
            <div
              key={m._id}
              className={`max-w-[70%] text-sm px-3 py-2 rounded-lg ${
                m.senderId === user.id
                  ? "ml-auto bg-blue-600 text-white"
                  : "bg-gray-100"
              }`}
            >
              {m.postId && (
                <a
                  href={`/post/${m.postId}`}
                  className={`block mb-2 text-xs underline ${
                    m.senderId === user.id ? "text-white" : "text-blue-600"
                  }`}
                >
                  View shared post
                </a>
              )}
              {m.imageUrl && (
                <img
                  src={m.imageUrl}
                  alt="message"
                  className="max-w-full rounded mb-2"
                />
              )}
              {m.text}
            </div>
          ))}
        </div>
        <div className="p-4 border-t flex gap-2">
          <div className="flex-1 space-y-2">
            {imageData && (
              <div className="border rounded p-2 flex items-center gap-2">
                <img src={imageData} alt="preview" className="w-16 h-16 object-cover rounded" />
                <button
                  className="text-xs px-2 py-1 border rounded"
                  onClick={() => setImageData(null)}
                >
                  Remove
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 text-sm border rounded px-3 py-2"
                onKeyDown={e => {
                  if (e.key === "Enter") sendMessage();
                }}
              />
              <button
                className="px-2 py-2 border rounded text-sm"
                onClick={() => setShowEmojis(s => !s)}
                type="button"
              >
                🙂
              </button>
              <label className="px-2 py-2 border rounded text-sm cursor-pointer">
                📎
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      setImageData(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>
            {showEmojis && (
              <div className="flex flex-wrap gap-2 text-lg">
                {["😀", "😄", "😁", "😊", "😍", "🥳", "👍", "🙏", "🎉", "🔥"].map(e => (
                  <button
                    key={e}
                    onClick={() => setText(t => t + e)}
                    className="hover:scale-110"
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="px-4 py-2 text-sm rounded bg-blue-600 text-white"
            onClick={sendMessage}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Messages;
