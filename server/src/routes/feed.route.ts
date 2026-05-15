import { Router } from "express";
import { getFeedItems, getFeedSources } from "../controllers/feed.controller";
const router = Router();

router.get("/sources", getFeedSources);
router.get("/items", getFeedItems);

export default router;
