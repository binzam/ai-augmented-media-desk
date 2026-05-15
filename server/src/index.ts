import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/database";
import { getBot, initializeBot } from "./bot";
import draftRoutes from "./routes/draft.route";
import feedRoutes from "./routes/feed.route";
import quizRoutes from "./routes/quiz.route";

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());

// Basic health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});
app.use("/api/drafts", draftRoutes);
app.use("/api/feed", feedRoutes);
app.use("/api/quizzes", quizRoutes);

const launchBot = async () => {
  try {
    const bot = getBot();
    bot.launch();
    console.log("✅ Telegram Bot started");
  } catch (error) {
    throw new Error(`failed to launch telegram bot: ${error}`);
  }
};

const bootstrap = async () => {
  try {
    await connectDB();

    const bot = initializeBot();
    await launchBot();
    console.log("✅ Telegram Bot started");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });

    process.once("SIGINT", () => bot.stop("SIGINT"));
    process.once("SIGTERM", () => bot.stop("SIGTERM"));
  } catch (error) {
    console.error("❌ Failed to bootstrap application:", error);
    process.exit(1);
  }
};

bootstrap();
