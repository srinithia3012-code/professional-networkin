import React from "react";
import Sidebar from "@/components/Sidebar";
import Messages from "@/components/messages";
import { currentUser } from "@clerk/nextjs/server";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default async function MessagesPage() {
  const user = await currentUser();

  const plainUser = user
    ? {
        id: user.id,
        email: user.emailAddresses?.[0]?.emailAddress ?? undefined,
        firstName: user.firstName ?? undefined,
        lastName: user.lastName ?? undefined,
      }
    : null;

  return (
    <div className="pt-20 max-w-6xl mx-auto flex justify-between gap-8">
      <Sidebar user={plainUser} />
      <div className="flex-1">
        <Messages user={plainUser} />
      </div>
      <div className="hidden md:block w-1/4"></div>
      <ToastContainer />
    </div>
  );
}
