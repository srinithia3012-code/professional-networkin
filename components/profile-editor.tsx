"use client";

import React, { useCallback, useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Certificate {
  id?: string;
  title: string;
  issuer?: string;
  year?: string;
}

interface Experience {
  id?: string;
  title: string;
  company?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

interface Project {
  id?: string;
  title: string;
  role?: string;
  link?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

interface ProfileEditorProps {
  initialSummary?: string;
  initialSkills?: string[];
  initialCertificates?: Certificate[];
  initialExperiences?: Experience[];
  initialLanguages?: string[];
  initialProjects?: Project[];
  initialBio?: string;
  initialFirstName?: string;
  initialLastName?: string;
  initialRole?: "job_seeker" | "hiring";
}

const ProfileEditor: React.FC<ProfileEditorProps> = ({
  initialSummary = "",
  initialSkills = [],
  initialCertificates = [],
  initialExperiences = [],
  initialLanguages = [],
  initialProjects = [],
  initialBio = "",
  initialFirstName = "",
  initialLastName = "",
  initialRole = "job_seeker",
}) => {
  const router = useRouter();
  
  // Core state
  const [summary, setSummary] = useState(initialSummary);
  const [bio, setBio] = useState(initialBio);
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [skillsText, setSkillsText] = useState("");
  const [skills, setSkills] = useState<string[]>(initialSkills);
  const [languages, setLanguages] = useState(initialLanguages);
  const [languagesText, setLanguagesText] = useState(initialLanguages.join(", "));
  const [role, setRole] = useState<"job_seeker" | "hiring">(initialRole);
  
  // Array states with IDs
  const [certificates, setCertificates] = useState<Certificate[]>(
    initialCertificates.map((c, i) => ({ ...c, id: c.id || `cert-${i}` }))
  );
  const [experiences, setExperiences] = useState<Experience[]>(
    initialExperiences.map((e, i) => ({ ...e, id: e.id || `exp-${i}` }))
  );
  const [projects, setProjects] = useState<Project[]>(
    initialProjects.map((p, i) => ({ ...p, id: p.id || `proj-${i}` }))
  );

  // UI states
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Validation
  const canSave = firstName.trim() && lastName.trim() && skills.length > 0;

  // Skills handlers
  const addSkill = () => {
    const value = skillsText.trim();
    if (!value || skills.includes(value)) return;
    setSkills(prev => [...prev, value]);
    setSkillsText("");
  };

  const removeSkill = (skill: string) => {
    setSkills(prev => prev.filter(s => s !== skill));
  };

  // Languages sync
  const handleLanguagesChange = (value: string) => {
    setLanguagesText(value);
    const parsed = value
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);
    setLanguages(parsed);
  };

  // Certificate handlers
  const addCertificate = () => {
    setCertificates(prev => [
      ...prev,
      { id: `cert-${Date.now()}`, title: "", issuer: "", year: "" }
    ]);
  };

  const updateCertificate = (id: string, next: Partial<Certificate>) => {
    setCertificates(prev =>
      prev.map(c => (c.id === id ? { ...c, ...next } : c))
    );
  };

  const removeCertificate = (id: string) => {
    setCertificates(prev => prev.filter(c => c.id !== id));
  };

  // Experience handlers
  const addExperience = () => {
    setExperiences(prev => [
      ...prev,
      {
        id: `exp-${Date.now()}`,
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  };

  const updateExperience = (id: string, next: Partial<Experience>) => {
    setExperiences(prev =>
      prev.map(e => (e.id === id ? { ...e, ...next } : e))
    );
  };

  const removeExperience = (id: string) => {
    setExperiences(prev => prev.filter(e => e.id !== id));
  };

  // Project handlers
  const addProject = () => {
    setProjects(prev => [
      ...prev,
      {
        id: `proj-${Date.now()}`,
        title: "",
        role: "",
        link: "",
        description: "",
        startDate: "",
        endDate: "",
      },
    ]);
  };

  const updateProject = (id: string, next: Partial<Project>) => {
    setProjects(prev =>
      prev.map(p => (p.id === id ? { ...p, ...next } : p))
    );
  };

  const removeProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  // Optimized save with validation
  const save = async () => {
    if (!canSave) {
      setError("Please add first name, last name, and at least one skill");
      return;
    }

    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary,
          skills,
          certificates,
          experiences,
          languages,
          projects,
          role,
          bio,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "Failed to save profile");
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border rounded-lg p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Edit Profile</h2>
        <button
          className="px-6 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          onClick={save}
          disabled={saving || !canSave}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}
      {saved && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">Profile saved successfully!</p>
        </div>
      )}

      {/* Basic Info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            First name *
          </label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
            placeholder="John"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Last name *
          </label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={lastName}
            onChange={e => setLastName(e.target.value)}
            placeholder="Doe"
          />
        </div>
      </div>

      {/* Role */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">
          Role
        </label>
        <select
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          value={role}
          onChange={e =>
            setRole(e.target.value === "hiring" ? "hiring" : "job_seeker")
          }
        >
          <option value="job_seeker">Job Seeker</option>
          <option value="hiring">Hiring</option>
        </select>
      </div>

      {/* Headline/Bio */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">
          Headline / Bio
        </label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="e.g. Full Stack Developer | React | Next.js | Node.js"
          maxLength={160}
        />
      </div>

      {/* Summary */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">
          Summary
        </label>
        <textarea
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[120px] resize-vertical"
          value={summary}
          onChange={e => setSummary(e.target.value)}
          placeholder="Tell us about your professional experience, skills, and achievements..."
          rows={4}
          maxLength={2000}
        />
      </div>

      {/* Skills */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-2">
          Skills *
        </label>
        <div className="flex gap-2 mb-3">
          <input
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={skillsText}
            onChange={e => setSkillsText(e.target.value)}
            placeholder="e.g. JavaScript, React, Next.js"
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                addSkill();
              }
            }}
          />
          <button
            type="button"
            className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            onClick={addSkill}
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {skills.map(skill => (
            <button
              key={skill}
              type="button"
              className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full hover:bg-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
              onClick={() => removeSkill(skill)}
            >
              {skill} <span className="text-gray-500">×</span>
            </button>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-2">
          Languages
        </label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none mb-3"
          value={languagesText}
          onChange={e => handleLanguagesChange(e.target.value)}
          placeholder="English, Hindi, Tamil, German"
        />
        <div className="flex flex-wrap gap-2">
          {languages.map(lang => (
            <span
              key={lang}
              className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full"
            >
              {lang}
            </span>
          ))}
        </div>
      </div>

      {/* Experiences */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-gray-500">Experience</label>
          <button
            type="button"
            className="text-xs px-3 py-1 font-medium border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 transition-colors"
            onClick={addExperience}
          >
            Add Experience
          </button>
        </div>
        <div className="space-y-4">
          {experiences.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center border-2 border-dashed border-gray-200 rounded-lg">
              No work experience added
            </p>
          ) : (
            experiences.map(exp => (
              <div key={exp.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={exp.title || ""}
                    onChange={e => updateExperience(exp.id!, { title: e.target.value })}
                    placeholder="Job Title"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={exp.company || ""}
                    onChange={e => updateExperience(exp.id!, { company: e.target.value })}
                    placeholder="Company"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={exp.location || ""}
                    onChange={e => updateExperience(exp.id!, { location: e.target.value })}
                    placeholder="Location"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={exp.startDate || ""}
                    onChange={e => updateExperience(exp.id!, { startDate: e.target.value })}
                    placeholder="Start (Jan 2022)"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={exp.endDate || ""}
                    onChange={e => updateExperience(exp.id!, { endDate: e.target.value })}
                    placeholder="End (Present)"
                  />
                </div>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none mt-3 min-h-[80px] resize-vertical"
                  value={exp.description || ""}
                  onChange={e => updateExperience(exp.id!, { description: e.target.value })}
                  placeholder="Describe your responsibilities and achievements..."
                  rows={3}
                />
                <button
                  type="button"
                  className="mt-3 px-3 py-1 text-xs font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 focus:ring-2 focus:ring-red-500 transition-colors"
                  onClick={() => removeExperience(exp.id!)}
                >
                  Remove Experience
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Projects */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-gray-500">Projects</label>
          <button
            type="button"
            className="text-xs px-3 py-1 font-medium border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 transition-colors"
            onClick={addProject}
          >
            Add Project
          </button>
        </div>
        <div className="space-y-4">
          {projects.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center border-2 border-dashed border-gray-200 rounded-lg">
              No projects added
            </p>
          ) : (
            projects.map(proj => (
              <div key={proj.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={proj.title || ""}
                    onChange={e => updateProject(proj.id!, { title: e.target.value })}
                    placeholder="Project Title"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={proj.role || ""}
                    onChange={e => updateProject(proj.id!, { role: e.target.value })}
                    placeholder="Your Role"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={proj.link || ""}
                    onChange={e => updateProject(proj.id!, { link: e.target.value })}
                    placeholder="Live URL (optional)"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={proj.startDate || ""}
                    onChange={e => updateProject(proj.id!, { startDate: e.target.value })}
                    placeholder="Start (Jan 2023)"
                  />
                  <input
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={proj.endDate || ""}
                    onChange={e => updateProject(proj.id!, { endDate: e.target.value })}
                    placeholder="End (Present)"
                  />
                </div>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none mt-3 min-h-[80px] resize-vertical"
                  value={proj.description || ""}
                  onChange={e => updateProject(proj.id!, { description: e.target.value })}
                  placeholder="Describe the project, technologies used, and your contributions..."
                  rows={3}
                />
                <button
                  type="button"
                  className="mt-3 px-3 py-1 text-xs font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 focus:ring-2 focus:ring-red-500 transition-colors"
                  onClick={() => removeProject(proj.id!)}
                >
                  Remove Project
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Certificates */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-gray-500">Certificates</label>
          <button
            type="button"
            className="text-xs px-3 py-1 font-medium border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 transition-colors"
            onClick={addCertificate}
          >
            Add Certificate
          </button>
        </div>
        <div className="space-y-3">
          {certificates.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center border-2 border-dashed border-gray-200 rounded-lg">
              No certificates added
            </p>
          ) : (
            certificates.map(cert => (
              <div
                key={cert.id}
                className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr_auto] items-end"
              >
                <input
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  value={cert.title || ""}
                  onChange={e => updateCertificate(cert.id!, { title: e.target.value })}
                  placeholder="Certificate Name"
                />
                <input
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  value={cert.issuer || ""}
                  onChange={e => updateCertificate(cert.id!, { issuer: e.target.value })}
                  placeholder="Issuer (Coursera, Udemy, etc.)"
                />
                <input
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  value={cert.year || ""}
                  onChange={e => updateCertificate(cert.id!, { year: e.target.value })}
                  placeholder="Year (2024)"
                />
                <button
                  type="button"
                  className="px-4 py-2 text-xs font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 focus:ring-2 focus:ring-red-500 h-[42px] transition-colors"
                  onClick={() => removeCertificate(cert.id!)}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileEditor;
