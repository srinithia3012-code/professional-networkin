"use server";

import connectDB from "./db";
import { revalidatePath } from "next/cache";
import { currentUser } from "@clerk/nextjs/server";
import { v2 as cloudinary } from "cloudinary";

// Models
import { Post } from "@/models/post.model";
import { Comment } from "@/models/comment.model";
import { User, IUser } from "@/models/user.model";
import { Connection } from "@/models/connection.model";

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

/* =====================================================
   POSTS
===================================================== */

// Create Post
export const createPostAction = async (
  inputText: string,
  selectedFile: string
) => {
  await connectDB();

  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");
  if (!inputText) throw new Error("Input field is required");

  const dbUser = await User.findOne({ userId: user.id });

  const userDatabase: IUser = {
    firstName: user.firstName || "Patel",
    lastName: user.lastName || "Mern Stack",
    userId: user.id,
    profilePhoto: dbUser?.profilePhoto || user.imageUrl,
  };

  try {
    if (selectedFile) {
      const uploadResponse = await cloudinary.uploader.upload(selectedFile);

      await Post.create({
        description: inputText,
        user: userDatabase,
        imageUrl: uploadResponse.secure_url,
      });
    } else {
      await Post.create({
        description: inputText,
        user: userDatabase,
      });
    }

    revalidatePath("/");
  } catch (error) {
    throw new Error("Failed to create post");
  }
};

// Get All Posts
export const getAllPosts = async () => {
  try {
    await connectDB();

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate({
        path: "comments",
        options: { sort: { createdAt: -1 } },
      });

    return JSON.parse(JSON.stringify(posts));
  } catch (error) {
    // Render should continue even if MongoDB is temporarily unavailable.
    return [];
  }
};

// Delete Post
export const deletePostAction = async (postId: string) => {
  await connectDB();

  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");

  const post = await Post.findById(postId);
  if (!post) throw new Error("Post not found");

  if (post.user.userId !== user.id) {
    throw new Error("Not authorized");
  }

  await Post.deleteOne({ _id: postId });
  revalidatePath("/");
};

/* =====================================================
   COMMENTS
===================================================== */

export const createCommentAction = async (
  postId: string,
  formData: FormData
) => {
  await connectDB();

  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");

  const inputText = formData.get("inputText") as string;
  if (!inputText) throw new Error("Comment required");

  const post = await Post.findById(postId);
  if (!post) throw new Error("Post not found");

  const dbUser = await User.findOne({ userId: user.id });

  const userDatabase: IUser = {
    firstName: user.firstName || "Patel",
    lastName: user.lastName || "Mern Stack",
    userId: user.id,
    profilePhoto: dbUser?.profilePhoto || user.imageUrl,
  };

  const comment = await Comment.create({
    textMessage: inputText,
    user: userDatabase,
  });

  post.comments?.push(comment._id);
  await post.save();

  revalidatePath("/");
};

/* =====================================================
   PROFILE PHOTO
===================================================== */

export const updateProfilePhotoAction = async (image: string) => {
  await connectDB();

  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");
  if (!image) throw new Error("Image required");

  const uploadResponse = await cloudinary.uploader.upload(image, {
    folder: "profile-photos",
  });

  await User.findOneAndUpdate(
    { userId: user.id },
    {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      profilePhoto: uploadResponse.secure_url,
    },
    { upsert: true, new: true }
  );

  revalidatePath("/");

  return uploadResponse.secure_url;
};

/* =====================================================
   MY NETWORK
===================================================== */

// Send Connection Request
export const sendConnectionRequest = async (receiverId: string) => {
  await connectDB();

  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");
  if (user.id === receiverId) return;

  const exists = await Connection.findOne({
    $or: [
      { requester: user.id, receiver: receiverId },
      { requester: receiverId, receiver: user.id },
    ],
  });

  if (exists) return;

  await Connection.create({
    requester: user.id,
    receiver: receiverId,
    status: "pending",
  });

  revalidatePath("/mynetwork");
};

export const acceptConnectionRequest = async (connectionId: string) => {
  await connectDB();

  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");

  await Connection.findByIdAndUpdate(connectionId, {
    status: "accepted",
  });

  revalidatePath("/mynetwork");
};


// Get My Connections
export const getMyConnections = async () => {
  await connectDB();

  const user = await currentUser();
  if (!user) return [];

  const connections = await Connection.find({
    status: "accepted",
    $or: [{ requester: user.id }, { receiver: user.id }],
  });

  const connectedIds = connections.map((c) =>
    c.requester === user.id ? c.receiver : c.requester
  );

  return await User.find({ userId: { $in: connectedIds } });
};

// People You May Know
export const getPeopleYouMayKnow = async () => {
  await connectDB();

  const user = await currentUser();
  if (!user) return [];

  const connections = await Connection.find({
    $or: [{ requester: user.id }, { receiver: user.id }],
  });

  const excludedIds = new Set<string>([user.id]);

  connections.forEach((c) => {
    excludedIds.add(c.requester);
    excludedIds.add(c.receiver);
  });

  return await User.find({
    userId: { $nin: Array.from(excludedIds) },
  });
};
