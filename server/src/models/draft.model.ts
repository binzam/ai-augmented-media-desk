import mongoose, { Schema, Document } from "mongoose";

export interface IDraft extends Document {
  sourceTitle: string;
  sourceUrl: string;
  draftContent: string;
  status: "pending" | "published" | "discarded";
  privateMessageId?: number;
}

const DraftSchema: Schema = new Schema(
  {
    sourceTitle: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    draftContent: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "published", "discarded"],
      default: "pending",
    },
    privateMessageId: { type: Number },
  },
  { timestamps: true },
);

export const Draft = mongoose.model<IDraft>("Draft", DraftSchema);
