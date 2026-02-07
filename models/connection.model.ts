import mongoose, { Document, Model } from "mongoose";

export interface IConnection {
  requester: string;
  receiver: string;
  status: "pending" | "accepted";
}

export interface IConnectionDocument extends IConnection, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IConnectionModel extends Model<IConnectionDocument> {
  sendRequest(requester: string, receiver: string): Promise<IConnectionDocument>;
  acceptRequest(requester: string, receiver: string): Promise<IConnectionDocument | null>;
  getConnections(userId: string): Promise<IConnectionDocument[]>;
  getPendingRequests(userId: string): Promise<IConnectionDocument[]>;
}

const connectionSchema = new mongoose.Schema<IConnectionDocument>(
  {
    requester: { type: String, required: true },
    receiver: { type: String, required: true },
    status: { type: String, enum: ["pending", "accepted"], default: "pending" },
  },
  { timestamps: true }
);

// ======================
// Static Methods
// ======================

// Send a connection request
connectionSchema.statics.sendRequest = async function (
  requester: string,
  receiver: string
) {
  // Prevent duplicate requests
  const existing = await this.findOne({
    $or: [
      { requester, receiver },
      { requester: receiver, receiver: requester }, // prevent reverse duplicates
    ],
  });
  if (existing) {
    return existing;
  }

  return this.create({ requester, receiver });
};

// Accept a connection request
connectionSchema.statics.acceptRequest = async function (
  requester: string,
  receiver: string
) {
  return this.findOneAndUpdate(
    { requester, receiver, status: "pending" },
    { status: "accepted" },
    { new: true }
  );
};

// Get all accepted connections for a user
connectionSchema.statics.getConnections = async function (userId: string) {
  return this.find({
    $or: [
      { requester: userId, status: "accepted" },
      { receiver: userId, status: "accepted" },
    ],
  });
};

// Get all pending requests received by a user
connectionSchema.statics.getPendingRequests = async function (userId: string) {
  return this.find({ receiver: userId, status: "pending" });
};

// ======================
// Export Model
// ======================

export const Connection: IConnectionModel =
  (mongoose.models.Connection as IConnectionModel) ||
  mongoose.model<IConnectionDocument, IConnectionModel>(
    "Connection",
    connectionSchema
  );
