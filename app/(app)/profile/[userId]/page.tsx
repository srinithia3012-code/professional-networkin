import React from "react";
import Sidebar from "@/components/Sidebar";
import ProfileActions from "@/components/profile-actions";
import ProfileEditor from "@/components/profile-editor";
import { currentUser, clerkClient } from "@clerk/nextjs/server";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";

export default async function ProfilePage({
  params,
}: {
  params: { userId: string };
}) {
  const user = await currentUser();

  const plainUser = user
    ? {
        id: user.id,
        email: user.emailAddresses?.[0]?.emailAddress ?? undefined,
        firstName: user.firstName ?? undefined,
        lastName: user.lastName ?? undefined,
      }
    : null;

  const clerkUser = await clerkClient.users.getUser(params.userId);

  await connectDB();
  const dbUser = await User.findOne({ userId: params.userId }).lean();

  const profile = {
    userId: clerkUser.id,
    firstName: dbUser?.firstName || clerkUser.firstName || "",
    lastName: dbUser?.lastName || clerkUser.lastName || "",
    profilePhoto: dbUser?.profilePhoto || clerkUser.imageUrl || "",
    bio: dbUser?.bio || "",
    summary: dbUser?.summary || "",
    skills: dbUser?.skills || [],
    certificates: dbUser?.certificates || [],
    experiences: dbUser?.experiences || [],
    languages: dbUser?.languages || [],
    projects: dbUser?.projects || [],
    role: dbUser?.role || "job_seeker",
    email: clerkUser.emailAddresses?.[0]?.emailAddress || "",
  };

  return (
    <div className="pt-20 max-w-6xl mx-auto flex justify-between gap-8">
      <Sidebar user={plainUser} />
      <div className="flex-1 space-y-6">
        <div className="bg-white border rounded-lg p-6">
          <div className="flex items-center gap-4">
            <img
              src={profile.profilePhoto || "/default-profile.png"}
              alt={`${profile.firstName} ${profile.lastName}`}
              className="w-20 h-20 rounded-full object-cover border"
            />
            <div className="flex-1">
              <h1 className="text-xl font-semibold">
                {profile.firstName} {profile.lastName}
              </h1>
              <p className="text-sm text-gray-500">{profile.email}</p>
              <p className="text-xs text-gray-500 mt-1">
                {profile.role === "hiring" ? "Hiring" : "Job Seeker"}
              </p>
              {profile.bio && <p className="text-sm text-gray-600 mt-2">{profile.bio}</p>}
            </div>
            {plainUser?.id !== profile.userId && (
              <ProfileActions targetUserId={profile.userId} />
            )}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold">About</h2>
          <p className="text-sm text-gray-700">
            {profile.summary || "No summary added yet."}
          </p>
        </div>

        <div className="bg-white border rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold">Skills</h2>
          {profile.skills.length === 0 && (
            <p className="text-sm text-gray-500">No skills added yet.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((s: string) => (
              <span key={s} className="text-xs px-2 py-1 rounded-full bg-gray-100">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold">Certificates</h2>
          {profile.certificates.length === 0 && (
            <p className="text-sm text-gray-500">No certificates added yet.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.certificates.map((c: any, i: number) => (
              <div key={`${c.title}-${i}`} className="border rounded p-4 h-full">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-xs text-gray-500">
                  {c.issuer || "Unknown issuer"} {c.year ? `• ${c.year}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold">Experience</h2>
          {profile.experiences.length === 0 && (
            <p className="text-sm text-gray-500">No experience added yet.</p>
          )}
          <div className="space-y-2">
            {profile.experiences.map((e: any, i: number) => (
              <div key={`${e.title}-${i}`} className="border rounded p-3">
                <p className="text-sm font-semibold">{e.title}</p>
                <p className="text-xs text-gray-500">
                  {e.company || "Company"} {e.location ? `• ${e.location}` : ""}
                </p>
                <p className="text-xs text-gray-500">
                  {(e.startDate || "Start")} {e.endDate ? `- ${e.endDate}` : ""}
                </p>
                {e.description && (
                  <p className="text-xs text-gray-600 mt-2">{e.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold">Projects</h2>
          {profile.projects.length === 0 && (
            <p className="text-sm text-gray-500">No projects added yet.</p>
          )}
          <div className="space-y-2">
            {profile.projects.map((p: any, i: number) => (
              <div key={`${p.title}-${i}`} className="border rounded p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{p.title}</p>
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 underline"
                    >
                      Link
                    </a>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {p.role || "Role"} {p.startDate ? `• ${p.startDate}` : ""}{" "}
                  {p.endDate ? `- ${p.endDate}` : ""}
                </p>
                {p.description && (
                  <p className="text-xs text-gray-600 mt-2">{p.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold">Languages</h2>
          {profile.languages.length === 0 && (
            <p className="text-sm text-gray-500">No languages added yet.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {profile.languages.map((l: string) => (
              <span key={l} className="text-xs px-2 py-1 rounded-full bg-gray-100">
                {l}
              </span>
            ))}
          </div>
        </div>

        {plainUser?.id === profile.userId && (
          <ProfileEditor
            initialSummary={profile.summary}
            initialSkills={profile.skills}
            initialCertificates={profile.certificates}
            initialExperiences={profile.experiences}
            initialLanguages={profile.languages}
            initialProjects={profile.projects}
            initialRole={profile.role}
            initialBio={profile.bio}
            initialFirstName={profile.firstName}
            initialLastName={profile.lastName}
          />
        )}
      </div>
      <div className="hidden md:block w-1/4"></div>
      <ToastContainer />
    </div>
  );
}
