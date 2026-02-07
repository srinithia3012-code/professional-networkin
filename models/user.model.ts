import mongoose, { Document, Model } from "mongoose";

export interface IUser {
  firstName: string;
  lastName: string;
  userId: string;
  profilePhoto?: string;
  bio?: string;
  summary?: string;
  skills?: string[];
  certificates?: {
    title: string;
    issuer?: string;
    year?: string;
  }[];
  experiences?: {
    title: string;
    company?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }[];
  languages?: string[];
  lastMessageSeenAt?: Date;
  projects?: {
    title: string;
    role?: string;
    link?: string;
    description?: string;
    startDate?: string;
    endDate?: string;
  }[];
  role?: "job_seeker" | "hiring";
}

export interface IUserDocument extends IUser, Document {
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema<IUserDocument>(
  {
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    userId: { type: String, required: true, unique: true },
    profilePhoto: { type: String, default: "" },
    bio: { type: String, default: "" },
    summary: { type: String, default: "" },
    skills: { type: [String], default: [] },
    certificates: {
      type: [
        {
          title: { type: String, required: true },
          issuer: { type: String, default: "" },
          year: { type: String, default: "" },
        },
      ],
      default: [],
    },
    experiences: {
      type: [
        {
          title: { type: String, required: true },
          company: { type: String, default: "" },
          location: { type: String, default: "" },
          startDate: { type: String, default: "" },
          endDate: { type: String, default: "" },
          description: { type: String, default: "" },
        },
      ],
      default: [],
    },
    languages: { type: [String], default: [] },
    lastMessageSeenAt: { type: Date, default: new Date(0) },
    projects: {
      type: [
        {
          title: { type: String, required: true },
          role: { type: String, default: "" },
          link: { type: String, default: "" },
          description: { type: String, default: "" },
          startDate: { type: String, default: "" },
          endDate: { type: String, default: "" },
        },
      ],
      default: [],
    },
    role: { type: String, enum: ["job_seeker", "hiring"], default: "job_seeker" },
  },
  { timestamps: true }
);

// Use the cached model if it exists (prevents overwrite errors in dev)
export const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", userSchema);
