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
    const updated = await Connection.acceptRequest(requester, receiver);
    if (!updated) {
      return NextResponse.json({ error: "Connection request not found." }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Error accepting connection request:", error);
    return NextResponse.json({ error: error.message || "Failed to accept request" }, { status: 500 });
  }
};
