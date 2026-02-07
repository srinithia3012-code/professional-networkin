// app/api/connections/[userId]/pending/route.ts
import connectDB from "@/lib/db";
import { Connection } from "@/models/connection.model";
import { auth } from '@clerk/nextjs/server';  // ← ADD THIS
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest, { params }: { params: { userId: string } }) => {
  try {
    // ← ADD AUTH CHECK
    const { userId } = auth();
    if (!userId || userId !== params.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const pending = await Connection.getPendingRequests(params.userId);
    
    return NextResponse.json(pending);
  } catch (error: any) {
    console.error("Error fetching pending requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch pending requests" }, 
      { status: 500 }
    );
  }
};
