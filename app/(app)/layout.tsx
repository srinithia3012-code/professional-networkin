import React from "react";
import Navbar from "@/components/Navbar";
import RoleGuard from "@/components/role-guard";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <Navbar />
      <RoleGuard />
      <div className="md:bg-[#F4F2EE] flex-1 w-full">
        <main className="max-w-6xl mx-auto">
          {children}
          <Toaster position="top-right" />
        </main>
      </div>
    </ClerkProvider>
  );
}
