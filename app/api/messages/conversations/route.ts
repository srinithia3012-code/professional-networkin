import connectDB from "@/lib/db";
import { Conversation } from "@/models/conversation.model";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export const GET = async () => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const conversations = await Conversation.find({
      participants: userId,
    }).sort({ lastMessageAt: -1, updatedAt: -1 });

    return NextResponse.json(conversations);
  } catch (error: any) {
    console.error("Error fetching conversations:", error);
    return NextResponse.json({ error: "Failed to fetch conversations" }, { status: 500 });
  }
};

export const POST = async (req: NextRequest) => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otherUserId } = await req.json();
    if (!otherUserId) {
      return NextResponse.json({ error: "otherUserId is required" }, { status: 400 });
    }
    if (otherUserId === userId) {
      return NextResponse.json({ error: "Cannot message yourself" }, { status: 400 });
    }

    await connectDB();
    const conversation = await Conversation.findOrCreate([userId, otherUserId]);
    return NextResponse.json(conversation);
  } catch (error: any) {
    console.error("Error creating conversation:", error);
    return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
  }
};
