import { useQuery, useMutation } from "@tanstack/react-query";
import {
  fetchFeedSources,
  fetchFeedItems,
  generateDraftFromItem,
  updateDraft,
  rewriteDraft,
  deleteDraft,
  fetchDrafts,
  postDraftToChannel,
} from "../services/rss-feed-services";
import { queryClient } from "../../../lib/query-client";

export const useFeedSources = () => {
  return useQuery({
    queryKey: ["feed-sources"],
    queryFn: fetchFeedSources,
  });
};

export const useFeedItems = (url: string | null) => {
  return useQuery({
    queryKey: ["feed-items", url],
    queryFn: () => fetchFeedItems(url as string),
    enabled: !!url,
    staleTime: 5 * 60 * 1000,
  });
};

export const useGenerateDraft = () => {
  return useMutation({
    mutationFn: generateDraftFromItem,
  });
};
export const useUpdateDraft = () => {
  return useMutation({
    mutationFn: updateDraft,
  });
};

export const useRewriteDraft = () => {
  return useMutation({
    mutationFn: rewriteDraft,
  });
};

export const useDeleteDraft = () => {
  return useMutation({
    mutationFn: deleteDraft,
  });
};
export const useDrafts = (status: string = "all") => {
  return useQuery({
    queryKey: ["drafts", status],
    queryFn: () => fetchDrafts(status),
  });
};

export const usePostDraft = () => {
  return useMutation({
    mutationFn: (id: string) => postDraftToChannel(id),
    onSuccess: () => {
      // Invalidate drafts query to refresh the lists
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
    },
  });
};
