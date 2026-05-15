import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Quiz } from "../types/quiz-types";
import { apiClient } from "../../../lib/api-client";

export const useDraftQuizzes = (draftId: string) => {
  return useQuery<Quiz[]>({
    queryKey: ["quizzes", draftId],
    queryFn: async () =>
      (await apiClient.get(`/api/quizzes/draft/${draftId}`)).data,
    // Poll the server every 5 seconds to get live vote updates
    refetchInterval: 5000,
  });
};

export const useGenerateQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (draftId: string) =>
      (await apiClient.post(`/api/quizzes/generate`, { draftId })).data,
    onSuccess: (_, draftId) =>
      qc.invalidateQueries({ queryKey: ["quizzes", draftId] }),
  });
};

export const useUpdateQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Quiz> }) =>
      (await apiClient.put(`/api/quizzes/${id}`, data)).data,
    onSuccess: (res) =>
      qc.invalidateQueries({ queryKey: ["quizzes", res.draftId] }),
  });
};

export const useRewriteQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      instructions,
    }: {
      id: string;
      instructions: string;
    }) =>
      (await apiClient.post(`/api/quizzes/${id}/rewrite`, { instructions }))
        .data,
    onSuccess: (res) =>
      qc.invalidateQueries({ queryKey: ["quizzes", res.draftId] }),
  });
};

export const usePostQuiz = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await apiClient.post(`/api/quizzes/${id}/post`)).data,
    onSuccess: (res) =>
      qc.invalidateQueries({ queryKey: ["quizzes", res.draftId] }),
  });
};
