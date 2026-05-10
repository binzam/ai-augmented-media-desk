import { Router } from "express";
import { triggerIngestion } from "../controllers/ingestion.controller";
const router = Router();

router.get("/trigger", triggerIngestion);

export default router;
