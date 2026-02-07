import connectDB from "@/lib/db";
import { Conversation } from "@/models/conversation.model";
import { User } from "@/models/user.model";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const GET = async () => {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findOne({ userId }).lean();
    const lastSeen = user?.lastMessageSeenAt || new Date(0);

    const unreadCount = await Conversation.countDocuments({
      participants: userId,
      lastMessageAt: { $gt: lastSeen },
      lastMessageSenderId: { $ne: userId },
    });

    return NextResponse.json({ unread: unreadCount });
  } catch (error: any) {
    console.error("Error fetching unread count:", error);
    // Fail open: don't block the UI if DB is temporarily unavailable
    return NextResponse.json({ unread: 0 });
  }
};
