import React from "react";
import Sidebar from "@/components/Sidebar";
import Post from "@/components/Post";
import { currentUser } from "@clerk/nextjs/server";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import connectDB from "@/lib/db";
import { Post as PostModel } from "@/models/post.model";

export default async function PostPage({
  params,
}: {
  params: { postId: string };
}) {
  const user = await currentUser();

  const plainUser = user
    ? {
        id: user.id,
        email: user.emailAddresses?.[0]?.emailAddress ?? undefined,
        firstName: user.firstName ?? undefined,
        lastName: user.lastName ?? undefined,
      }
    : null;

  await connectDB();
  const post = await PostModel.findById(params.postId).populate({
    path: "comments",
    options: { sort: { createdAt: -1 } },
  });

  const safePost = post ? JSON.parse(JSON.stringify(post)) : null;

  return (
    <div className="pt-20 max-w-6xl mx-auto flex justify-between gap-8">
      <Sidebar user={plainUser} />
      <div className="flex-1">
        {safePost ? (
          <Post post={safePost} />
        ) : (
          <div className="bg-white border rounded-lg p-6">
            <p className="text-sm text-gray-500">Post not found.</p>
          </div>
        )}
      </div>
      <div className="hidden md:block w-1/4"></div>
      <ToastContainer />
    </div>
  );
}
