import { Telegraf, Markup } from "telegraf";
import { ContentService } from "../services/content.service";
import { Draft } from "../models/draft.model";

const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
const PUBLIC_CHANNEL_ID = process.env.PUBLIC_CHANNEL_ID || "";

export class BotController {
  static async sendDraftForReview(
    bot: Telegraf,
    draftId: string,
    content: string,
  ) {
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
      privateMessageId: message.message_id,
    });
  }

  static registerHandlers(bot: Telegraf) {
    bot.action(/^post:(.+)$/, async (ctx) => {
      const draftId = ctx.match[1];
      const draft = await ContentService.getDraftById(draftId);

      if (!draft || draft.status !== "pending") {
        return ctx.answerCbQuery(
          "Draft no longer available or already processed.",
        );
      }

      await ctx.telegram.sendMessage(PUBLIC_CHANNEL_ID, draft.draftContent, {
        parse_mode: "HTML",
      });

      draft.status = "published";
      await draft.save();

      await ctx.editMessageText(
        `✅ <b>Published:</b>\n\n${draft.draftContent}`,
        {
          parse_mode: "HTML",
        },
      );
      await ctx.answerCbQuery("Successfully posted!");
    });

    bot.action(/^rewrite:(.+)$/, async (ctx) => {
      const draftId = ctx.match[1];
      const draft = await ContentService.getDraftById(draftId);

      if (!draft) return ctx.answerCbQuery("Draft not found.");

      await ctx.answerCbQuery("Generating rewrite...");

      const newContent = await ContentService.generateDraft(
        draft.sourceTitle,
        draft.sourceUrl,
        "Rewrite this in a completely different tone.",
      );

      draft.draftContent = newContent;
      await draft.save();

      // Update the message inline with the new text, keeping the buttons
      await ctx.editMessageText(
        `<b>📝 Review Draft (Rewritten)</b>\n\n${newContent}`,
        {
          parse_mode: "HTML",
          ...Markup.inlineKeyboard([
            Markup.button.callback("🚀 Post Now", `post:${draftId}`),
            Markup.button.callback("🔄 Rewrite", `rewrite:${draftId}`),
            Markup.button.callback("🗑️ Delete", `delete:${draftId}`),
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
