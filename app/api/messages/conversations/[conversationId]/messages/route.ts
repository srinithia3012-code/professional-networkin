import connectDB from "@/lib/db";
import { Conversation } from "@/models/conversation.model";
import { Message } from "@/models/message.model";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { v2 as cloudinary } from "cloudinary";

export const GET = async (
  req: NextRequest,
  { params }: { params: { conversationId: string } }
) => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const conversation = await Conversation.findById(params.conversationId);
    if (!conversation || !conversation.participants.includes(userId)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const messages = await Message.find({ conversationId: conversation._id }).sort({
      createdAt: 1,
    });

    return NextResponse.json(messages);
  } catch (error: any) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
};

export const POST = async (
  req: NextRequest,
  { params }: { params: { conversationId: string } }
) => {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, image, postId } = await req.json();
    if (!text && !image && !postId) {
      return NextResponse.json({ error: "Text or image is required" }, { status: 400 });
    }

    await connectDB();
    const conversation = await Conversation.findById(params.conversationId);
    if (!conversation || !conversation.participants.includes(userId)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    let imageUrl = "";
    if (image) {
      cloudinary.config({
        cloud_name: process.env.CLOUD_NAME,
        api_key: process.env.API_KEY,
        api_secret: process.env.API_SECRET,
      });
      const upload = await cloudinary.uploader.upload(image, {
        folder: "messages",
      });
      imageUrl = upload.secure_url;
    }

    const message = await Message.create({
      conversationId: new Types.ObjectId(params.conversationId),
      senderId: userId,
      text: text || "",
      imageUrl,
      postId: postId || null,
    });

    const lastMessageText = imageUrl ? "Sent an image" : text;
    await Conversation.findByIdAndUpdate(params.conversationId, {
      lastMessage: lastMessageText,
      lastMessageAt: new Date(),
      lastMessageSenderId: userId,
    });

    return NextResponse.json(message);
  } catch (error: any) {
    console.error("Error sending message:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
};
