import connectDB from "@/lib/db";
import { Post } from "@/models/post.model";
import { User } from "@/models/user.model";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (
  req: NextRequest,
  { params }: { params: { postId: string } }
) => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const original = await Post.findById(params.postId);
    if (!original) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "User not authenticated" }, { status: 401 });
    }

    const dbUser = await User.findOne({ userId: clerkUser.id });
    const userDatabase = {
      firstName: clerkUser.firstName || "User",
      lastName: clerkUser.lastName || "",
      userId: clerkUser.id,
      profilePhoto: dbUser?.profilePhoto || clerkUser.imageUrl || "",
    };

    const repost = await Post.create({
      description: original.description,
      user: userDatabase,
      imageUrl: original.imageUrl || "",
      repostOf: original._id,
    });

    return NextResponse.json(repost);
  } catch (error: any) {
    console.error("Error reposting:", error);
    return NextResponse.json({ error: "Failed to repost" }, { status: 500 });
  }
};
