"use client";

import React, { useEffect, useState } from "react";
import JobsList from "@/components/jobs-list";

const JobsDashboard = () => {
  const [role, setRole] = useState<"job_seeker" | "hiring">("job_seeker");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data?.role === "hiring") setRole("hiring");
      } catch {
        setRole("job_seeker");
      }
    };
    load();
  }, []);

  if (role === "hiring") {
    return (
      <div className="space-y-4">
        <div className="border rounded-lg p-4">
          <h2 className="text-sm font-semibold">Post a job</h2>
          <p className="text-xs text-gray-500">
            Create a job post and start receiving applications.
          </p>
          <button className="mt-3 text-sm px-3 py-1 border rounded-full text-blue-600 border-blue-600">
            Create Job
          </button>
        </div>
        <div className="border rounded-lg p-4">
          <h2 className="text-sm font-semibold">Recent applicants</h2>
          <p className="text-xs text-gray-500">No applicants yet.</p>
        </div>
      </div>
    );
  }

  return <JobsList />;
};

export default JobsDashboard;
