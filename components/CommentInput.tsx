"use client";
import React from "react";
import ProfilePhoto from "./shared/ProfilePhoto";
import { useUser } from "@clerk/nextjs";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { createCommentAction } from "@/lib/serveractions";
import { toast } from "react-toastify";

interface CommentInputProps {
  postId: string;
}

const CommentInput: React.FC<CommentInputProps> = ({ postId }) => {
  const { user } = useUser();

  const commentActionHandler = async (formData: FormData) => {
    try {
      if (!user) {
        toast.error("Please log in first");
        return;
      }

      const inputText = formData.get("inputText") as string;
      if (!inputText || inputText.trim() === "") {
        toast.error("Comment cannot be empty");
        return;
      }

      await createCommentAction(postId, formData); // pass FormData
      toast.success("Comment posted!");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <form action={commentActionHandler}>
      <div className="flex items-center gap-2">
        <ProfilePhoto src={user?.imageUrl ?? ""} />
        <Input
          type="text"
          name="inputText"
          placeholder="Add a comment"
          className="rounded-full flex-1"
        />
        <Button type="submit" variant="outline" className="rounded-full">
          Send
        </Button>
      </div>
    </form>
  );
};

export default CommentInput;
