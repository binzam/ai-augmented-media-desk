import { Request, Response } from "express";
import { ContentService } from "../services/content.service";
import { Quiz } from "../models/quiz.model";
import { getBot } from "../bot"; // Assuming you have a Telegraf bot instance getter

export const generateQuizAction = async (req: Request, res: Response) => {
  try {
    const { draftId } = req.body;
    const quiz = await ContentService.generateQuiz(draftId);
    res.status(200).json(quiz);
  } catch (error) {
    res.status(500).json({ error: "Failed to generate quiz." });
  }
};

export const getQuizzesByDraftAction = async (req: Request, res: Response) => {
  const quizzes = await Quiz.find({ draftId: req.params.draftId });
  res.status(200).json(quizzes);
};

export const updateQuizAction = async (req: Request, res: Response) => {
  const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.status(200).json(quiz);
};

export const rewriteQuizAction = async (req: Request, res: Response) => {
  try {
    const quiz = await ContentService.rewriteQuiz(
      req.params.id as string,
      req.body.instructions,
    );
    res.status(200).json(quiz);
  } catch (error) {
    res.status(500).json({ error: "Failed to rewrite quiz." });
  }
};

export const deleteQuizAction = async (req: Request, res: Response) => {
  await Quiz.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true });
};

export const postQuizAction = async (req: Request, res: Response) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz || quiz.status === "published") {
      return res.status(400).json({ error: "Invalid quiz" });
    }

    const bot = getBot();

    // Use the dedicated sendQuiz method with positional arguments
    const cleanQuestion = quiz.question.substring(0, 300);
    let cleanExplanation = quiz.explanation || "";
    if (cleanExplanation.length > 200) {
      // Truncate to 197 characters and add an ellipsis
      cleanExplanation = cleanExplanation.substring(0, 197) + "...";
    }
    const message = await bot.telegram.sendQuiz(
      process.env.PUBLIC_CHANNEL_ID!,
      cleanQuestion,
      quiz.options,
      {
        correct_option_id: quiz.correctOptionIndex,
        explanation: cleanExplanation || undefined, // undefined strips key if blank
      },
    );

    // Save identifiers returned from Telegram
    quiz.telegramPollId = message.poll.id;
    quiz.telegramMessageId = message.message_id;
    quiz.status = "published";
    quiz.publishedAt = new Date();
    await quiz.save();

    res.status(200).json(quiz);
  } catch (error) {
    console.error("Failed to post quiz to channel:", error);
    res.status(500).json({ error: "Failed to post quiz" });
  }
};
