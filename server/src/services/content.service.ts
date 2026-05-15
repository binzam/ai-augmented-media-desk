import { GoogleGenerativeAI } from "@google/generative-ai";
import { Draft, IDraft } from "../models/draft.model";
import { IQuiz, Quiz } from "../models/quiz.model";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export class ContentService {
  static async generateDraft(
    title: string,
    link: string,
    snippet?: string,
    extraInstruction?: string,
  ): Promise<IDraft> {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are an opinionated senior software engineer writing for Telegram.

Tone:
- concise
- sharp
- slightly cynical
- technically accurate

TASK:
Summarize this article.

Title: ${title}
Link: ${link}
Snippet: ${snippet || "N/A"}

Rules:
- max 3 sentences
- avoid generic intros
- use strict Telegram HTML formatting

${extraInstruction || ""}
`;
    const result = await model.generateContent(prompt);
    const content = result.response.text();
    const draft = await Draft.create({
      source: {
        title,
        url: link,
        snippet,
      },

      content: {
        current: content,
        versions: [
          {
            text: content,
          },
        ],
      },

      ai: {
        model: "gemini-2.5-flash",
        prompt,
      },

      status: "pending",
    });

    return draft;
  }
  static async updateDraft(
    id: string,
    newContent: string,
  ): Promise<IDraft | null> {
    const draft = await Draft.findById(id);
    if (!draft) throw new Error("Draft not found");

    // Save previous version to history
    draft.content.versions.push({
      text: draft.content.current,
      createdAt: new Date(),
    });
    draft.content.current = newContent;

    return await draft.save();
  }

  static async rewriteDraft(
    id: string,
    extraInstruction: string = "",
  ): Promise<IDraft | null> {
    const draft = await Draft.findById(id);
    if (!draft) throw new Error("Draft not found");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      You are an opinionated senior software engineer writing for Telegram.
      Rewrite the following draft to improve it.
      
      Original Title: ${draft.source.title}
      Current Draft: ${draft.content.current}
      
      User Revision Instructions: ${extraInstruction || "Make it punchier, concise, and professional."}
      
      Rules:
      - max 3 sentences
      - avoid generic intros
      - use Telegram HTML formatting
    `;

    const result = await model.generateContent(prompt);
    const newContent = result.response.text();

    draft.content.versions.push({
      text: draft.content.current,
      createdAt: new Date(),
    });
    draft.content.current = newContent;

    return await draft.save();
  }

  static async deleteDraft(id: string): Promise<void> {
    await Draft.findByIdAndDelete(id);
  }
  static async getDraftById(id: string) {
    return await Draft.findById(id);
  }
  static async generateQuiz(draftId: string): Promise<IQuiz> {
    const draft = await Draft.findById(draftId);
    if (!draft) throw new Error("Draft not found");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      Based on the following article draft, generate a single multiple-choice question.
      
      Draft Content: ${draft.content.current}
      
      Requirements:
- Exactly 1 question (max 300 characters).
- Exactly 4 options (max 100 characters per option).
- 1 correct option index (0, 1, 2, or 3).
- A short explanation of why it's correct (CRITICAL: Strict maximum of 180 characters to fit Telegram limits).
      
      Respond strictly in the following JSON format:
      {
        "question": "Question text",
        "options": ["Opt 1", "Opt 2", "Opt 3", "Opt 4"],
        "correctOptionIndex": 0,
        "explanation": "Explanation text"
      }
    `;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });

    const quizData = JSON.parse(result.response.text());

    const quiz = await Quiz.create({
      draftId: draft._id,
      ...quizData,
      status: "pending",
    });

    return quiz;
  }

  static async rewriteQuiz(
    quizId: string,
    instructions: string,
  ): Promise<IQuiz> {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) throw new Error("Quiz not found");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      Rewrite the following multiple-choice quiz based on these instructions: "${instructions}"
      
      Current Quiz:
      Question: ${quiz.question}
      Options: ${JSON.stringify(quiz.options)}
      Correct Index: ${quiz.correctOptionIndex}
      
      Respond strictly in JSON format:
      {
        "question": "String",
        "options": ["String", "String", "String", "String"],
        "correctOptionIndex": Number,
        "explanation": "String"
      }
    `;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });

    const updatedData = JSON.parse(result.response.text());

    quiz.question = updatedData.question;
    quiz.options = updatedData.options;
    quiz.correctOptionIndex = updatedData.correctOptionIndex;
    quiz.explanation = updatedData.explanation;

    return await quiz.save();
  }
}
