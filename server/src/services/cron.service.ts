// import cron from "node-cron";
// import { Telegraf } from "telegraf";
// import { RssService } from "./rss.service";
// import { BotController } from "../controllers/bot.controller";
// import { ContentService } from "./content.service";

// export class CronService {
//   // static async runIngestion(bot: Telegraf) {
//   //   console.log("⏳ Running content ingestion...");
//   //   try {
//   //     const newsItem = await RssService.fetchLatestTechNews();
//   //     if (!newsItem) {
//   //       console.log("No new items found in RSS feed.");
//   //       return;
//   //     }

//   //     const draftContent = await ContentService.generateDraft(
//   //       newsItem.title!,
//   //       newsItem.link!,
//   //       newsItem.contentSnippet || "",
//   //     );

//   //     const draft = await ContentService.createPendingDraft(
//   //       newsItem.title!,
//   //       newsItem.link!,
//   //       draftContent,
//   //     );

//   //     await BotController.sendDraftForReview(
//   //       bot,
//   //       draft._id.toString(),
//   //       draftContent,
//   //     );
//   //     console.log("✅ Draft generated and sent for review.");
//   //   } catch (error) {
//   //     console.error("❌ Error during ingestion:", error);
//   //   }
//   // }
//   // static startJobs(bot: Telegraf) {
//   //   cron.schedule("0 9 * * *", async () => {
//   //     await this.runIngestion(bot);
//   //   });
//   //   console.log("✅ Cron jobs registered");
//   // }
// }
