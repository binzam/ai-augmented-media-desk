import { Telegraf } from "telegraf";
import { BotController } from "./controllers/bot.controller";
import { CronService } from "./services/cron.service";

let botInstance: Telegraf | null = null;
export const initializeBot = (): Telegraf => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    throw new Error("TELEGRAM_BOT_TOKEN is not defined.");
  }

  const bot = new Telegraf(botToken);

  BotController.registerHandlers(bot);

  bot.command("fetch", async (ctx) => {
    if (ctx.chat.id.toString() !== process.env.ADMIN_CHAT_ID) return;

    await ctx.reply("🔄 Manually triggering RSS fetch and AI generation...");
    await CronService.runIngestion(bot);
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
