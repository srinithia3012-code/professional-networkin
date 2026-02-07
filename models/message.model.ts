import mongoose, { Document, Model, Types } from "mongoose";

export interface IMessage {
  conversationId: Types.ObjectId;
  senderId: string;
  text?: string;
  imageUrl?: string;
  postId?: Types.ObjectId | null;
}

export interface IMessageDocument extends IMessage, Document {
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new mongoose.Schema<IMessageDocument>(
  {
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    senderId: { type: String, required: true },
    text: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", default: null },
  },
  { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });

export const Message: Model<IMessageDocument> =
  mongoose.models.Message || mongoose.model<IMessageDocument>("Message", messageSchema);
