import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const list = await clerkClient.users.getUserList({ limit: 200 });
    const clerkUsers = Array.isArray(list) ? list : list.data;
    const clerkIds = clerkUsers.map(u => u.id);

    await connectDB();
    const dbUsers = await User.find({ userId: { $in: clerkIds } }).lean();
    const dbById = new Map(dbUsers.map(u => [u.userId, u]));

    const users = clerkUsers.map(u => {
      const db = dbById.get(u.id);
      return {
        userId: u.id,
        firstName: db?.firstName || u.firstName || "",
        lastName: db?.lastName || u.lastName || "",
        profilePhoto: db?.profilePhoto || u.imageUrl || "",
        bio: db?.bio || "",
        summary: db?.summary || "",
        skills: db?.skills || [],
        certificates: db?.certificates || [],
        experiences: db?.experiences || [],
        languages: db?.languages || [],
        projects: db?.projects || [],
        role: db?.role || "job_seeker",
        email: u.emailAddresses?.[0]?.emailAddress || "",
      };
    });

    return NextResponse.json(users);
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
};
