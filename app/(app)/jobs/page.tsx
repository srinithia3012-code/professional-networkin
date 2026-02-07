import React from "react";
import Sidebar from "@/components/Sidebar";
import { currentUser } from "@clerk/nextjs/server";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import JobsDashboard from "@/components/jobs-dashboard";

export default async function JobsPage() {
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
        <div className="bg-white border rounded-lg p-6 space-y-4">
          <h1 className="text-xl font-semibold">Jobs</h1>
          <p className="text-sm text-gray-600">
            Job recommendations and saved jobs will appear here.
          </p>
          <JobsDashboard />
        </div>
      </div>
      <div className="hidden md:block w-1/4"></div>
      <ToastContainer />
    </div>
  );
}
