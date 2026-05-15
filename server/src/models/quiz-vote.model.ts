import mongoose from "mongoose";
import { Schema } from "mongoose";

export interface IQuizVote extends Document {
  quizId: mongoose.Types.ObjectId;
  telegramPollId: string;
  userId: number;
  username?: string;
  firstName?: string;
  selectedOptionIndex: number;
  isCorrect: boolean;
  answeredAt: Date;
}

const QuizVoteSchema = new Schema<IQuizVote>({
  quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
  telegramPollId: { type: String, required: true, index: true },
  userId: { type: Number, required: true },
  username: { type: String },
  firstName: { type: String },
  selectedOptionIndex: { type: Number, required: true },
  isCorrect: { type: Boolean, required: true },
  answeredAt: { type: Date, default: Date.now },
});

export const QuizVote = mongoose.model<IQuizVote>("QuizVote", QuizVoteSchema);
