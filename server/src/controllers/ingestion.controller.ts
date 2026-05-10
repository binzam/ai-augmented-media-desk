import { getBot } from "../bot";
import { CronService } from "../services/cron.service";
import { Request, Response } from "express";

export const triggerIngestion = async (req: Request, res: Response) => {
  try {
    // Retrieve the active bot instance
    const bot = getBot();

    // Trigger ingestion in the background
    CronService.runIngestion(bot);

    res
      .status(200)
      .json({ message: "Ingestion process started in the background." });
  } catch (error) {
    console.error("Failed to trigger ingestion:", error);
    res.status(500).json({ error: "Failed to trigger ingestion process." });
  }
};
