import Image from "next/image";
import React from "react";
import Link from "next/link";
import ProfilePhoto from "./shared/ProfilePhoto";
import { getAllPosts } from "@/lib/serveractions";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";

const Sidebar = async ({ user }: { user: any }) => {
  const posts = await getAllPosts();
  let profilePhoto = user?.imageUrl || "/banner.jpg";
  if (user?.id) {
    try {
      await connectDB();
      const dbUser = await User.findOne({ userId: user.id }).lean();
      if (dbUser?.profilePhoto) profilePhoto = dbUser.profilePhoto;
    } catch {
      // Keep rendering the sidebar if the database is unavailable.
    }
  }
  return (
    <div className="hidden md:block w-[20%] h-fit border bordergray-300 bg-white rounded-lg">
      <div className="flex relative flex-col items-center">
        <div className="w-full h-16 overflow-hidden">
          {user && (
            <Image
              src={"/banner.jpg"}
              alt="Banner"
              width={200}
              height={200}
              className="w-full h-full rounded-t"
            />
          )}
        </div>
        <div className="my-1 absolute top-10 left-[40%]">
          {user?.id ? (
            <Link href={`/profile/${user.id}`}>
              <ProfilePhoto src={profilePhoto} />
            </Link>
          ) : (
            <ProfilePhoto src={profilePhoto} />
          )}
        </div>
        <div className="border-b border-b-gray-300">
          <div className="p-2 mt-5 text-center">
            {user?.id ? (
              <Link href={`/profile/${user.id}`}>
                <h1 className="font-bold hover:underline cursor-pointer">
                  {user
                    ? `${user?.firstName} ${user?.lastName}`
                    : "Full name"}
                </h1>
              </Link>
            ) : (
              <h1 className="font-bold hover:underline cursor-pointer">
                {user
                  ? `${user?.firstName} ${user?.lastName}`
                  : "Full name"}
              </h1>
            )}
            <p className="text-xs">@{user?.username || "username"}</p>
          </div>
        </div>
      </div>
      <div className="text-xs">
        <div className="w-full flex justify-between items-center px-3 py-2 hover:bg-gray-200 cursor-pointer">
          <p>Post Impression</p>
          <p className="text-blue-500 font-bold">88</p>
        </div>
        <div className="w-full flex justify-between items-center px-3 py-2 hover:bg-gray-200 cursor-pointer">
          <p>Posts</p>
          <p className="text-blue-500 font-bold">{posts?.length}</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
