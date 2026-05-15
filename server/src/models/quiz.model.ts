// models/quiz.model.ts
import mongoose, { Schema, Document } from "mongoose";

export interface IQuiz extends Document {
  draftId: mongoose.Types.ObjectId;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  status: "pending" | "published";
  telegramPollId?: string;
  telegramMessageId?: number;

  // NEW: Fields to track anonymous stats
  totalVoterCount: number;
  optionStats: number[];

  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const QuizSchema = new Schema<IQuiz>(
  {
    draftId: { type: Schema.Types.ObjectId, ref: "Draft", required: true },
    question: { type: String, required: true },
    options: {
      type: [String],
      required: true,
      validate: [
        (val: string[]) => val.length === 4,
        "Options must be exactly 4",
      ],
    },
    correctOptionIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String },
    status: {
      type: String,
      enum: ["pending", "published"],
      default: "pending",
    },
    telegramPollId: { type: String, index: true }, // Added index for faster lookups during bot events
    telegramMessageId: { type: Number },

    // NEW: Default stats
    totalVoterCount: { type: Number, default: 0 },
    optionStats: { type: [Number], default: [0, 0, 0, 0] },

    publishedAt: Date,
  },
  { timestamps: true },
);

export const Quiz = mongoose.model<IQuiz>("Quiz", QuizSchema);
