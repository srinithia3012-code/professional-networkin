import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export const GET = async () => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ userId }).lean();
    return NextResponse.json(user || null);
  } catch (error: any) {
    console.error("Error fetching profile:", error);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
};

export const PUT = async (req: NextRequest) => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      summary,
      skills,
      certificates,
      bio,
      firstName,
      lastName,
      profilePhoto,
      experiences,
      languages,
      projects,
      role,
    } = await req.json();

    const update: any = {};
    if (summary !== undefined) update.summary = summary;
    if (Array.isArray(skills)) update.skills = skills;
    if (Array.isArray(certificates)) update.certificates = certificates;
    if (Array.isArray(experiences)) update.experiences = experiences;
    if (Array.isArray(languages)) update.languages = languages;
    if (Array.isArray(projects)) update.projects = projects;
    if (role !== undefined) update.role = role === "hiring" ? "hiring" : "job_seeker";
    if (bio !== undefined) update.bio = bio;
    if (firstName !== undefined) update.firstName = firstName;
    if (lastName !== undefined) update.lastName = lastName;
    if (profilePhoto !== undefined) update.profilePhoto = profilePhoto;

    await connectDB();
    const updated = await User.findOneAndUpdate(
      { userId },
      update,
      { upsert: true, new: true }
    );

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Error updating profile:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
};
