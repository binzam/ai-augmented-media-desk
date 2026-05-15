export interface FeedSource {
  id: string;
  name: string;
  url: string;
}

export interface FeedItem {
  title: string;
  link: string;
  contentSnippet: string;
  pubDate: string;
}
export type DraftStatus =
  | "pending"
  | "reviewing"
  | "published"
  | "discarded"
  | "failed";

export interface DraftVersion {
  text: string;
  createdAt: string;
  _id: string;
}

export interface Draft {
  _id: string;
  source: {
    title: string;
    url: string;
    snippet?: string;
    publishedAt?: string;
  };
  content: {
    current: string;
    versions: DraftVersion[];
  };
  status: DraftStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateDraftResponse {
  message: string;
  draft: Draft;
}

export interface DraftResponse {
  message: string;
  draft: {
    _id: string;
    source: {
      title: string;
      url: string;
      snippet: string;
    };
    content: {
      current: string;
      versions: {
        text: string;
        _id: string;
        createdAt: string;
      }[];
    };
    ai: {
      model: string;
      prompt: string;
    };
    status: "pending" | "reviewing" | "published" | "discarded";
    createdAt: string;
    updatedAt: string;
    __v: number;
    telegram?: {
      adminMessageId?: number;
      channelMessageId?: number;
    };
  };
}