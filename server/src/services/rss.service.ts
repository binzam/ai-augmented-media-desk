import Parser from "rss-parser";

const parser = new Parser();

export class RssService {
  static async fetchLatestTechNews() {
    // Dev.to's RSS feed
    const feed = await parser.parseURL("https://dev.to/feed");

    const latestItem = feed.items[0];
    return {
      title: latestItem.title,
      link: latestItem.link,
      contentSnippet: latestItem.contentSnippet,
    };
  }
}
