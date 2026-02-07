import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = async () => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    await User.findOneAndUpdate(
      { userId },
      { lastMessageSeenAt: new Date() },
      { upsert: true, new: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("Error marking messages seen:", error);
    return NextResponse.json({ error: "Failed to mark seen" }, { status: 500 });
  }
};
