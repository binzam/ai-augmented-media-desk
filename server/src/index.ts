import "dotenv/config";
import express from "express";
import { connectDB } from "./config/database";
import { initializeBot } from "./bot";
import { CronService } from "./services/cron.service";
import ingestionRoutes from "./routes/ingestion.route";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Basic health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});
app.use("/api/ingestion", ingestionRoutes);

const bootstrap = async () => {
  try {
    // 1. Connect Database
    await connectDB();

    // 2. Initialize Telegram Bot
    const bot = initializeBot();

    // Launch bot using long-polling for local development
    bot.launch();
    console.log("✅ Telegram Bot started");

    // 3. Start Background Jobs
    CronService.startJobs(bot);
    // 4. Start Express Server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });

    // Enable graceful stop
    process.once("SIGINT", () => bot.stop("SIGINT"));
    process.once("SIGTERM", () => bot.stop("SIGTERM"));
  } catch (error) {
    console.error("❌ Failed to bootstrap application:", error);
    process.exit(1);
  }
};

bootstrap();
