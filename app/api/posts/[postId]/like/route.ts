import connectDB from "@/lib/db";
import { Post } from "@/models/post.model";
import { NextRequest, NextResponse } from "next/server";

// GET likes
export const GET = async (req: NextRequest, { params }: { params: { postId: string } }) => {
  try {
    await connectDB();

    const post = await Post.findById(params.postId);
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

    return NextResponse.json(post.likes);
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
};

// POST likes
export const POST = async (req: NextRequest, { params }: { params: { postId: string } }) => {
  try {
    await connectDB();

    const { userId } = await req.json(); // expect { userId: string } in body
    if (!userId) return NextResponse.json({ error: "User ID is required." }, { status: 400 });

    const post = await Post.findById(params.postId);
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

    // Add userId to likes array if not already present
    await post.updateOne({ $addToSet: { likes: userId } });

    return NextResponse.json({ message: "Post liked successfully." });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
};
