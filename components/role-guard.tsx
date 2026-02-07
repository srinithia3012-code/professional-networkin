"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const RoleGuard = () => {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) return;
        const profile = await res.json();
        if (!profile && pathname !== "/onboarding") {
          router.replace("/onboarding");
        }
      } catch {
        // ignore
      }
    };
    check();
  }, [pathname, router]);

  return null;
};

export default RoleGuard;
