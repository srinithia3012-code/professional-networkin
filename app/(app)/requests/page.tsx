import React from "react";
import Requests from "@/components/requests";
import Sidebar from "@/components/Sidebar";
import { currentUser } from "@clerk/nextjs/server";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default async function RequestsPage() {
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
      <Requests user={plainUser} />
      <div className="hidden md:block w-1/4"></div>
      <ToastContainer />
    </div>
  );
}
