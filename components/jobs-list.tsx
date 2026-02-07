"use client";

import React, { useEffect, useState } from "react";

type Job = {
  id: string;
  title: string;
  meta: string;
};

const JOBS: Job[] = [
  { id: "job-1", title: "Frontend Developer", meta: "Remote · Full-time" },
  { id: "job-2", title: "Backend Engineer", meta: "Bengaluru · Full-time" },
  { id: "job-3", title: "Full Stack Developer", meta: "Remote · Contract" },
  { id: "job-4", title: "UI Engineer", meta: "Chennai · Full-time" },
];

const STORAGE_KEY = "applied_jobs";

const JobsList = () => {
  const [applied, setApplied] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setApplied(JSON.parse(raw));
    } catch {
      setApplied({});
    }
  }, []);

  const toggleApply = (jobId: string) => {
    setApplied(prev => {
      const next = { ...prev, [jobId]: !prev[jobId] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {JOBS.map(job => {
        const isApplied = !!applied[job.id];
        return (
          <div key={job.id} className="border rounded-lg p-4">
            <p className="text-sm font-semibold">{job.title}</p>
            <p className="text-xs text-gray-500">{job.meta}</p>
            <button
              className={`mt-3 text-sm px-3 py-1 border rounded-full ${
                isApplied
                  ? "bg-blue-600 text-white border-blue-600"
                  : "text-blue-600 border-blue-600"
              }`}
              onClick={() => toggleApply(job.id)}
            >
              {isApplied ? "Applied" : "Apply"}
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default JobsList;
