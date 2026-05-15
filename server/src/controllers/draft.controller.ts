import { getBot } from "../bot";
import { Draft } from "../models/draft.model";
import { ContentService } from "../services/content.service";
import { Request, Response } from "express";
import mongoose from "mongoose";

const PUBLIC_CHANNEL_ID = process.env.PUBLIC_CHANNEL_ID || "";

export const getDraftsAction = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;

    const query: mongoose.QueryFilter<any> = {};

    if (typeof status === "string" && status !== "all") {
      query.status = status;
    }

    const drafts = await Draft.find(query).sort({ createdAt: -1 });
    res.status(200).json(drafts);
  } catch (error) {
    console.error("Failed to fetch drafts:", error);
    res.status(500).json({ error: "Failed to fetch drafts." });
  }
};

export const postDraftToChannelAction = async (req: Request, res: Response) => {
  try {
    const draftId = req.params.id;
    const draft = await Draft.findById(draftId);

    if (!draft) {
      return res.status(404).json({ error: "Draft not found." });
    }

    if (draft.status === "published") {
      return res.status(400).json({ error: "Draft is already published." });
    }

    const bot = getBot();

    // Post to the public channel
    const message = await bot.telegram.sendMessage(
      PUBLIC_CHANNEL_ID,
      draft.content.current,
      {
        parse_mode: "HTML",
      },
    );

    // Update draft status
    draft.status = "published";
    draft.telegram = {
      ...draft.telegram,
      channelMessageId: message.message_id,
    };
    draft.publishedAt = new Date();
    await draft.save();

    res.status(200).json({ message: "Successfully posted to channel!", draft });
  } catch (error) {
    console.error("Failed to post draft:", error);
    res.status(500).json({ error: "Failed to post draft to Telegram." });
  }
};

export const generateDraftAction = async (req: Request, res: Response) => {
  try {
    const { item } = req.body;

    console.log("generateDraftAction req.body.item:", { item });
    const draft = await ContentService.generateDraft(
      item.title,
      item.link,
      item.contentSnippet,
    );
    res.status(200).json({ message: "Draft generated successfully!", draft });
  } catch (error) {
    console.error("Generation error:", error);
    res.status(500).json({ error: "Failed to generate content." });
  }
};

export const updateDraftAction = async (req: Request, res: Response) => {
  try {
    const draftId = req.params.id as string;
    const draft = await ContentService.updateDraft(draftId, req.body.content);
    res.status(200).json(draft);
  } catch (error) {
    res.status(500).json({ error: "Failed to update draft." });
  }
};

export const rewriteDraftAction = async (req: Request, res: Response) => {
  try {
    const draftId = req.params.id as string;
    const draft = await ContentService.rewriteDraft(
      draftId,
      req.body.instruction,
    );
    res.status(200).json(draft);
  } catch (error) {
    res.status(500).json({ error: "Failed to rewrite draft." });
  }
};

export const deleteDraftAction = async (req: Request, res: Response) => {
  try {
    const draftId = req.params.id as string;
    await ContentService.deleteDraft(draftId);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete draft." });
  }
};
