import { apiClient } from "../../../lib/api-client";
import type {
  Draft,
  DraftResponse,
  FeedItem,
  FeedSource,
} from "../types/rss-feed-types";

export const fetchFeedSources = async (): Promise<FeedSource[]> => {
  const { data } = await apiClient.get("/api/feed/sources");
  return data;
};

export const fetchFeedItems = async (url: string): Promise<FeedItem[]> => {
  const { data } = await apiClient.get("/api/feed/items", {
    params: { url },
  });
  return data;
};

export const generateDraftFromItem = async (
  item: FeedItem,
): Promise<DraftResponse> => {
  const { data } = await apiClient.post("/api/drafts/generate", { item });
  return data;
};

export const updateDraft = async ({
  id,
  content,
}: {
  id: string;
  content: string;
}): Promise<Draft> => {
  const { data } = await apiClient.put(`/api/drafts/${id}`, { content });
  return data;
};

export const rewriteDraft = async ({
  id,
  instruction,
}: {
  id: string;
  instruction?: string;
}): Promise<Draft> => {
  const { data } = await apiClient.post(`/api/drafts/${id}/rewrite`, {
    instruction,
  });
  return data;
};

export const deleteDraft = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/drafts/${id}`);
};

export const fetchDrafts = async (status: string = "all"): Promise<Draft[]> => {
  const { data } = await apiClient.get(`/api/drafts?status=${status}`);
  return data;
};

export const postDraftToChannel = async (
  id: string,
): Promise<{ message: string; draft: Draft }> => {
  const { data } = await apiClient.post(`/api/drafts/${id}/post`);
  return data;
};
