"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

const RoleOnboarding = () => {
  const [role, setRole] = useState<"job_seeker" | "hiring" | "">("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const save = async () => {
    if (!role) return;
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        throw new Error("Failed to save role");
      }
      router.replace("/");
    } catch {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border rounded-lg p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Choose your role</h1>
        <p className="text-sm text-gray-600">
          This helps us personalize your experience.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          className={`border rounded-lg p-4 text-left hover:shadow-sm transition ${
            role === "job_seeker" ? "border-blue-600" : "border-gray-200"
          }`}
          onClick={() => setRole("job_seeker")}
        >
          <p className="text-sm font-semibold">Job Seeker</p>
          <p className="text-xs text-gray-500">
            Find jobs, connect with recruiters, and grow your network.
          </p>
        </button>
        <button
          className={`border rounded-lg p-4 text-left hover:shadow-sm transition ${
            role === "hiring" ? "border-blue-600" : "border-gray-200"
          }`}
          onClick={() => setRole("hiring")}
        >
          <p className="text-sm font-semibold">Hiring</p>
          <p className="text-xs text-gray-500">
            Post jobs, review candidates, and hire talent.
          </p>
        </button>
      </div>

      <button
        className="px-4 py-2 text-sm rounded bg-blue-600 text-white disabled:opacity-60"
        onClick={save}
        disabled={!role || saving}
      >
        {saving ? "Saving..." : "Continue"}
      </button>
    </div>
  );
};

export default RoleOnboarding;
