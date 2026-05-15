import mongoose, { Schema, Document } from "mongoose";

export type DraftStatus =
  | "pending"
  | "reviewing"
  | "published"
  | "discarded"
  | "failed";

export interface IDraft extends Document {
  source: {
    title: string;
    url: string;
    snippet?: string;
    publishedAt?: Date;
  };

  content: {
    current: string;
    versions: {
      text: string;
      createdAt: Date;
    }[];
  };

  ai: {
    model: string;
    prompt: string;
  };

  telegram: {
    adminMessageId?: number;
    channelMessageId?: number;
  };

  status: DraftStatus;

  publishedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const DraftSchema = new Schema<IDraft>(
  {
    source: {
      title: { type: String, required: true },
      url: { type: String, required: true },
      snippet: String,
      publishedAt: Date,
    },

    content: {
      current: { type: String, required: true },

      versions: [
        {
          text: String,
          createdAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
    },

    ai: {
      model: String,
      prompt: String,
    },

    telegram: {
      adminMessageId: Number,
      channelMessageId: Number,
    },

    status: {
      type: String,
      enum: ["pending", "reviewing", "published", "discarded", "failed"],
      default: "pending",
    },

    publishedAt: Date,
  },
  {
    timestamps: true,
  },
);

export const Draft = mongoose.model<IDraft>("Draft", DraftSchema);
