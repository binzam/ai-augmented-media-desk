import Parser from "rss-parser";

const parser = new Parser();

const FEED_SOURCES = [
  { id: "devto", name: "Dev.to", url: "https://dev.to/feed" },
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/feed/" },
  {
    id: "verge",
    name: "The Verge",
    url: "https://www.theverge.com/rss/index.xml",
  },
  {
    id: "fcc",
    name: "FreeCodeCamp",
    url: "https://www.freecodecamp.org/news/rss/",
  },
  {
    id: "smashing",
    name: "Smashing Magazine",
    url: "https://www.smashingmagazine.com/feed/",
  },
  {
    id: "webdev",
    name: "web.dev",
    url: "https://web.dev/feed.xml",
  },
  {
    id: "logrocket",
    name: "LogRocket Frontend",
    url: "https://blog.logrocket.com/category/frontend/feed/",
  },

  // Modern UI, React & TypeScript
  {
    id: "react",
    name: "React Official Blog",
    url: "https://react.dev/rss.xml",
  },
  {
    id: "typescript",
    name: "TypeScript Blog",
    url: "https://devblogs.microsoft.com/typescript/feed/",
  },
  {
    id: "joshwcomeau",
    name: "Josh W. Comeau",
    url: "https://www.joshwcomeau.com/rss.xml",
  },
  {
    id: "tkdodo",
    name: "TkDodo's Blog",
    url: "https://tkdodo.eu/blog/rss.xml",
  },

  // Developer Communities (Filtered for Web Dev if possible, though Dev.to is general)
  {
    id: "devto-webdev",
    name: "Dev.to (Web Dev)",
    url: "https://dev.to/feed/tag/webdev",
  },
  {
    id: "fcc",
    name: "FreeCodeCamp",
    url: "https://www.freecodecamp.org/news/rss/",
  },
];

export class RssService {
  static getSources() {
    return FEED_SOURCES;
  }

  static async fetchFeedItems(feedUrl: string) {
    try {
      const feed = await parser.parseURL(feedUrl);
      return feed.items.map((item) => ({
        title: item.title,
        link: item.link,
        contentSnippet:
          item.contentSnippet || item.content || "No description available.",
        pubDate: item.pubDate,
      }));
    } catch (error) {
      console.error(`Failed to fetch feed from ${feedUrl}:`, error);
      throw new Error("Failed to parse RSS feed");
    }
  }
}
