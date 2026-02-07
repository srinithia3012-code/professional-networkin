import connectDB from "@/lib/db";
import { Connection } from "@/models/connection.model";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest, { params }: { params: { userId: string } }) => {
  try {
    const { userId } = auth();
    const { requester } = await req.json();
    const receiver = params.userId;

    if (!userId || userId !== requester) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!requester || !receiver) {
      return NextResponse.json({ error: "Requester and receiver are required." }, { status: 400 });
    }

    await connectDB();
    const connection = await Connection.sendRequest(requester, receiver);
    return NextResponse.json(connection);
  } catch (error: any) {
    console.error("Error sending connection request:", error);
    return NextResponse.json({ error: error.message || "Failed to send request" }, { status: 500 });
  }
};
