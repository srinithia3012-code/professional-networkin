import React, { useState } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { MessageCircleMore, Repeat, Send, ThumbsUp } from "lucide-react";
import { IPostDocument } from "@/models/post.model";
import { useUser } from "@clerk/nextjs";
import CommentInput from "./CommentInput";
import Comments from "./Comments";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const SocialOptions = ({ post }: { post: IPostDocument }) => {
  const { user } = useUser();
  const router = useRouter();
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(post.likes);
  const [commentOpen, setCommentOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");

  const likeOrDislikeHandler = async () => {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }
    const tempLiked = liked;
    const tempLikes = likes;
    const dislike = likes?.filter((userId) => userId !== user.id);
    const like = [...(likes ?? []), user.id];
    const newLike = liked ? dislike : like;

    setLiked(!liked);
    setLikes(newLike);

    const res = await fetch(
      `/api/posts/${post._id}/${liked ? "dislike" : "like"}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId: user.id }),
      }
    );
    if (!res.ok) {
      setLiked(tempLiked);
      toast.error("Failed to like or dislike");
      return;
    }

    const fetchAllLikes = await fetch(`/api/posts/${post._id}/like`);
    if (!fetchAllLikes.ok) {
      setLikes(tempLikes);
      toast.error("Failed to fetch like");
      return;
    }

    const likeData = await fetchAllLikes.json();
    setLikes(likeData);
  };

  const repostHandler = async () => {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }
    const res = await fetch(`/api/posts/${post._id}/repost`, {
      method: "POST",
    });
    if (!res.ok) {
      toast.error("Failed to repost");
      return;
    }
    toast.success("Reposted");
    router.refresh();
  };

  const openSendDialog = async () => {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      const filtered = data.filter((u: any) => u.userId !== user.id);
      setRecipients(filtered);
      setSendOpen(true);
    } catch {
      toast.error("Failed to load recipients");
    }
  };

  const sendHandler = async () => {
    if (!user) return;
    if (!selectedId) {
      toast.error("Select a recipient");
      return;
    }
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otherUserId: selectedId }),
      });
      const convo = await res.json();
      if (!res.ok) {
        throw new Error(convo?.error || "Failed to start conversation");
      }

      const text = `Shared a post: ${post.description}`;
      const sendRes = await fetch(
        `/api/messages/conversations/${convo._id}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, postId: post._id }),
        }
      );
      if (!sendRes.ok) {
        throw new Error("Failed to send");
      }
      toast.success("Sent");
      setSendOpen(false);
      setSelectedId("");
      setSearch("");
      router.push(`/messages?c=${convo._id}`);
    } catch (err) {
      toast.error("Failed to send");
    }
  };
  return (
    <div>
      <div className="text-sm mx-2 p-2 flex items-center justify-between border-b border-gray-300">
        {likes && likes.length > 0 && (
          <p className="text-xm text-gray-500 hover:text-blue-500 hover:underline hover:cursor-pointer">
            {likes.length} likes
          </p>
        )}
        {post.comments && post.comments.length > 0 && (
          <p
            onClick={() => setCommentOpen(!commentOpen)}
            className="text-xm text-gray-500 hover:text-blue-500 hover:underline hover:cursor-pointer"
          >
            {post.comments.length} message
          </p>
        )}
      </div>
      <div className="flex items-center m-1 justify-between">
        <Button
          onClick={likeOrDislikeHandler}
          variant={"ghost"}
          className="flex items-center gap-1 rounded-lg text-gray-600 hover:text-black"
        >
          <ThumbsUp className={`${liked && "fill-[#378FE9]"}`} />
          <p className={`${liked && "text-[#378FE9]"}`}>Like</p>
        </Button>
        <Button
          onClick={() => setCommentOpen(!commentOpen)}
          variant={"ghost"}
          className="flex items-center gap-1 rounded-lg text-gray-600 hover:text-black"
        >
          <MessageCircleMore />
          <p>Message</p>
        </Button>
        <Button
          variant={"ghost"}
          className="flex items-center gap-1 rounded-lg text-gray-600 hover:text-black"
          onClick={repostHandler}
        >
          <Repeat />
          <p>Repost</p>
        </Button>
        <Button
          variant={"ghost"}
          className="flex items-center gap-1 rounded-lg text-gray-600 hover:text-black"
          onClick={openSendDialog}
        >
          <Send />
          <p>Send</p>
        </Button>
      </div>
      <Dialog open={sendOpen} onOpenChange={setSendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send to</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              placeholder="Search people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="max-h-60 overflow-auto border rounded">
              {recipients
                .filter((u) =>
                  `${u.firstName} ${u.lastName}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
                )
                .map((u) => (
                  <button
                    key={u.userId}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${
                      selectedId === u.userId ? "bg-gray-50" : ""
                    }`}
                    onClick={() => setSelectedId(u.userId)}
                  >
                    {u.firstName} {u.lastName}
                  </button>
                ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendOpen(false)}>
              Cancel
            </Button>
            <Button onClick={sendHandler}>Send</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {commentOpen && (
        <div className="p-4">
          <CommentInput postId={post._id} />
          <Comments post={post} />
        </div>
      )}
    </div>
  );
};

export default SocialOptions;
