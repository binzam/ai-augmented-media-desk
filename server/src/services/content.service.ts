import { GoogleGenerativeAI } from "@google/generative-ai";
import { Draft, IDraft } from "../models/draft.model";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export class ContentService {
  static async generateDraft(
    title: string,
    link: string,
    snippet: string,
  ): Promise<string> {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
  You are an opinionated, senior software engineer writing for a Telegram channel.
  Your tone: Professional, slightly cynical but excited about genuine innovation, concise.

  EXAMPLES OF YOUR STYLE:
  1. "React just dropped a new hook. It's basically a wrapper for X, but the DX looks cleaner. Worth a look if you're struggling with Y."
  2. "Another day, another NoSQL vulnerability. This one's specifically hitting local dev environments. Check your config."

  TASK:
  Summarize this article: ${title}
  Source: ${link}
  
  RULES:
  - No "In this article..." or "Check out this post..."
  - Max 3 sentences.
  - One link at the bottom.
  - Use <b> for titles.
`;
    // const prompt = `
    //   You are an expert technical writer for a Telegram channel.
    //   Create an engaging, short post based on this article:
    //   Title: ${title}
    //   Summary: ${snippet}
    //   Link: ${link}

    //   Formatting Rules:
    //   1. Use ONLY Telegram-supported HTML tags: <b>, <i>, <code>, <pre>, <a href="...">.
    //   2. Escape any < or > signs inside code blocks as &lt; and &gt;.
    //   3. Keep it punchy, add relevant emojis, and include a clear call to action.
    // `;

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  static async createPendingDraft(
    title: string,
    link: string,
    content: string,
  ): Promise<IDraft> {
    return await Draft.create({
      sourceTitle: title,
      sourceUrl: link,
      draftContent: content,
      status: "pending",
    });
  }

  static async getDraftById(id: string) {
    return await Draft.findById(id);
  }
}
