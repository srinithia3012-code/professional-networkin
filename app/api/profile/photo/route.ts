import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

export const POST = async (req: NextRequest) => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { image } = await req.json();
    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    cloudinary.config({
      cloud_name: process.env.CLOUD_NAME,
      api_key: process.env.API_KEY,
      api_secret: process.env.API_SECRET,
    });

    const upload = await cloudinary.uploader.upload(image, {
      folder: "profile-photos",
    });

    await connectDB();
    const updated = await User.findOneAndUpdate(
      { userId },
      { profilePhoto: upload.secure_url },
      { upsert: true, new: true }
    );

    return NextResponse.json({ profilePhoto: updated?.profilePhoto || upload.secure_url });
  } catch (error: any) {
    console.error("Error updating profile photo:", error);
    return NextResponse.json({ error: "Failed to update profile photo" }, { status: 500 });
  }
};
