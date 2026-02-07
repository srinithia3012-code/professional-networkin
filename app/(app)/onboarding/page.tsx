import React from "react";
import Sidebar from "@/components/Sidebar";
import { currentUser } from "@clerk/nextjs/server";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RoleOnboarding from "@/components/role-onboarding";

export default async function OnboardingPage() {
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
        <RoleOnboarding />
      </div>
      <div className="hidden md:block w-1/4"></div>
      <ToastContainer />
    </div>
  );
}
