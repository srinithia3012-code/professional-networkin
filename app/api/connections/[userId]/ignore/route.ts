import connectDB from "@/lib/db";
import { Connection } from "@/models/connection.model";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest, { params }: { params: { userId: string } }) => {
  try {
    const { userId } = auth();
    const { receiver } = await req.json();
    const requester = params.userId;

    if (!userId || userId !== receiver) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!requester || !receiver) {
      return NextResponse.json({ error: "Requester and receiver are required." }, { status: 400 });
    }

    await connectDB();
    await Connection.deleteOne({ requester, receiver, status: "pending" });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("Error ignoring request:", error);
    return NextResponse.json({ error: error.message || "Failed to ignore request" }, { status: 500 });
  }
};
