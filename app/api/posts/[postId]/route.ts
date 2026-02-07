import connectDB from "@/lib/db";
import { Post } from "@/models/post.model";
import { NextResponse } from "next/server";

export const GET = async (
  req: Request,
  { params }: { params: { postId: string } }
) => {
  try {
    await connectDB();
    const post = await Post.findById(params.postId).populate({
      path: "comments",
      options: { sort: { createdAt: -1 } },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    return NextResponse.json(post);
  } catch (error: any) {
    console.error("Error fetching post:", error);
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
};
