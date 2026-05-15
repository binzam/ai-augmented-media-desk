import { Router } from "express";
import {
  generateQuizAction,
  getQuizzesByDraftAction,
  updateQuizAction,
  rewriteQuizAction,
  deleteQuizAction,
  postQuizAction,
} from "../controllers/quiz.controller";

const router = Router();

router.post("/generate", generateQuizAction);

router.get("/draft/:draftId", getQuizzesByDraftAction);

router.put("/:id", updateQuizAction);


router.post("/:id/rewrite", rewriteQuizAction);


router.post("/:id/post", postQuizAction);

router.delete("/:id", deleteQuizAction);

export default router;
