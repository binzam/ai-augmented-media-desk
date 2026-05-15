import { Telegraf } from "telegraf";
import { Quiz } from "./models/quiz.model";

let botInstance: Telegraf | null = null;
export const initializeBot = (): Telegraf => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    throw new Error("TELEGRAM_BOT_TOKEN is not defined.");
  }

  const bot = new Telegraf(botToken);

  bot.command("fetch", async (ctx) => {
    if (ctx.chat.id.toString() !== process.env.ADMIN_CHAT_ID) return;

    await ctx.reply("🔄 Manually triggering RSS fetch and AI generation...");
  });
  bot.on("poll", async (ctx) => {
    const pollInfo = ctx.poll;

    // Find the quiz in our DB using the poll ID
    const quiz = await Quiz.findOne({ telegramPollId: pollInfo.id });
    if (!quiz) return;

    // Extract the latest vote counts from the Telegram payload
    // ctx.poll.options is an array of objects: { text: string, voter_count: number }
    const updatedOptionStats = pollInfo.options.map((opt) => opt.voter_count);

    // Update the database with the new aggregates
    quiz.totalVoterCount = pollInfo.total_voter_count;
    quiz.optionStats = updatedOptionStats;

    await quiz.save();
  });
  bot.catch((err, ctx) => {
    console.error(`❌ Bot Error for ${ctx.updateType}:`, err);
  });
  botInstance = bot;
  return bot;
};

export const getBot = (): Telegraf => {
  if (!botInstance) {
    throw new Error("Bot has not been initialized yet.");
  }
  return botInstance;
};
