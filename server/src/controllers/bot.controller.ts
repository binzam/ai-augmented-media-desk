import { Telegraf, Markup } from "telegraf";
import { ContentService } from "../services/content.service";
import { Draft } from "../models/draft.model";
import { getBot } from "../bot";

const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
const PUBLIC_CHANNEL_ID = process.env.PUBLIC_CHANNEL_ID || "";

export class BotController {
  static async sendDraftForReview(draftId: string, content: string) {
    const bot = getBot();
    const message = await bot.telegram.sendMessage(
      ADMIN_CHAT_ID,
      `<b>📝 Review Draft</b>\n\n${content}`,
      {
        parse_mode: "HTML",
        ...Markup.inlineKeyboard([
          Markup.button.callback("Post", `post:${draftId}`),
          Markup.button.callback("Rewrite", `rewrite:${draftId}`),
          Markup.button.callback("Delete", `delete:${draftId}`),
        ]),
      },
    );
    await Draft.findByIdAndUpdate(draftId, {
      "telegram.adminMessageId": message.message_id,
      status: "reviewing",
    });
  }

  static registerHandlers() {
    const bot = getBot();

    bot.action(/^post:(.+)$/, async (ctx) => {
      const draftId = ctx.match[1];

      const draft = await Draft.findById(draftId);

      if (!draft) {
        return ctx.answerCbQuery("Draft not found");
      }

      if (draft.status === "published") {
        return ctx.answerCbQuery("Already published");
      }

      const message = await ctx.telegram.sendMessage(
        PUBLIC_CHANNEL_ID,
        draft.content.current,
        {
          parse_mode: "HTML",
        },
      );

      draft.status = "published";

      draft.telegram.channelMessageId = message.message_id;

      draft.publishedAt = new Date();

      await draft.save();

      await ctx.editMessageText(
        `✅ <b>Published</b>\n\n${draft.content.current}`,
        {
          parse_mode: "HTML",
        },
      );

      await ctx.answerCbQuery("Published!");
    });

    bot.action(/^rewrite:(.+)$/, async (ctx) => {
      const draftId = ctx.match[1];

      const draft = await Draft.findById(draftId);

      if (!draft) {
        return ctx.answerCbQuery("Draft not found");
      }

      await ctx.answerCbQuery("Rewriting...");

      const rewrittenDraft = await ContentService.generateDraft(
        draft.source.title,
        draft.source.url,
        draft.source.snippet,
        "Rewrite this with a completely different tone and structure.",
      );

      draft.content.current = rewrittenDraft.content.current;

      draft.content.versions.push({
        text: rewrittenDraft.content.current,
        createdAt: new Date(),
      });

      await draft.save();

      await ctx.editMessageText(
        `<b>📝 Rewritten Draft</b>\n\n${draft.content.current}`,
        {
          parse_mode: "HTML",

          ...Markup.inlineKeyboard([
            [
              Markup.button.callback("🚀 Post", `post:${draftId}`),
              Markup.button.callback("🔄 Rewrite", `rewrite:${draftId}`),
              Markup.button.callback("🗑 Delete", `delete:${draftId}`),
            ],
          ]),
        },
      );
    });

    bot.action(/^delete:(.+)$/, async (ctx) => {
      const draftId = ctx.match[1];
      await Draft.findByIdAndUpdate(draftId, { status: "discarded" });

      await ctx.editMessageText("🗑️ <i>Draft discarded.</i>", {
        parse_mode: "HTML",
      });
      await ctx.answerCbQuery("Draft deleted.");
    });
  }
}
