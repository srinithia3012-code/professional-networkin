// app/api/users/route.ts  ← CORRECT PATH
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const users = await User.find();
    return NextResponse.json(users);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
};
