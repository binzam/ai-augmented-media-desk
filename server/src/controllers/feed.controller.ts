import { Request, Response } from "express";
import { RssService } from "../services/rss.service";

export const getFeedSources = (req: Request, res: Response) => {
  try {
    const sources = RssService.getSources();
    res.status(200).json(sources);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve feed sources." });
  }
};

export const getFeedItems = async (req: Request, res: Response) => {
  try {
    const { url } = req.query;

    if (!url || typeof url !== "string") {
      return res
        .status(400)
        .json({ error: "Feed URL is required as a query parameter." });
    }

    const items = await RssService.fetchFeedItems(url);
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch and parse feed items." });
  }
};
