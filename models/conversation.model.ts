import mongoose, { Document, Model } from "mongoose";

export interface IConversation {
  participants: string[];
  participantsKey: string;
  lastMessage?: string;
  lastMessageAt?: Date;
  lastMessageSenderId?: string;
}

export interface IConversationDocument extends IConversation, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IConversationModel extends Model<IConversationDocument> {
  findOrCreate(participants: string[]): Promise<IConversationDocument>;
}

const conversationSchema = new mongoose.Schema<IConversationDocument>(
  {
    participants: { type: [String], required: true },
    participantsKey: { type: String, required: true, unique: true },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date },
    lastMessageSenderId: { type: String, default: "" },
  },
  { timestamps: true }
);

conversationSchema.statics.findOrCreate = async function (participants: string[]) {
  const sorted = [...participants].sort();
  const key = sorted.join(":");

  const existing = await this.findOne({ participantsKey: key });
  if (existing) return existing;

  return this.create({
    participants: sorted,
    participantsKey: key,
    lastMessage: "",
    lastMessageAt: new Date(0),
    lastMessageSenderId: "",
  });
};

export const Conversation: IConversationModel =
  (mongoose.models.Conversation as IConversationModel) ||
  mongoose.model<IConversationDocument, IConversationModel>(
    "Conversation",
    conversationSchema
  );
