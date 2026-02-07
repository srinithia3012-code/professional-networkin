import connectDB from "@/lib/db";
import { Connection } from "@/models/connection.model";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const { requester, receiver } = await req.json();

    if (!requester || !receiver) {
      return NextResponse.json({ error: "Requester and receiver are required." }, { status: 400 });
    }

    const connection = await Connection.sendRequest(requester, receiver);
    return NextResponse.json(connection);
  } catch (error: any) {
    console.error("Error sending connection request:", error);
    return NextResponse.json({ error: error.message || "Failed to send request" }, { status: 500 });
  }
};
