import { Router } from "express";
import {
  deleteDraftAction,
  generateDraftAction,
  getDraftsAction,
  postDraftToChannelAction,
  rewriteDraftAction,
  updateDraftAction,
} from "../controllers/draft.controller";
const router = Router();

router.get("/", getDraftsAction);
router.delete("/:id", deleteDraftAction);
router.post("/:id/rewrite", rewriteDraftAction);
router.put("/:id", updateDraftAction);
router.post("/:id/post", postDraftToChannelAction);
router.post("/generate", generateDraftAction);

export default router;
