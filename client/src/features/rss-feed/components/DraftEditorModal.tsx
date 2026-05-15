import { useState, useEffect } from "react";
import type { Draft } from "../types/rss-feed-types";
import {
  useUpdateDraft,
  useRewriteDraft,
  useDeleteDraft,
} from "../hooks/use-rss-feed-services";
import { QuizManager } from "../../quiz/pages/QuizManagerPage";

interface DraftEditorModalProps {
  draft: Draft | null;
  onClose: () => void;
  onDeleted: () => void;
}

export const DraftEditorModal = ({
  draft,
  onClose,
  onDeleted,
}: DraftEditorModalProps) => {
  const [content, setContent] = useState("");
  const [rewriteInstruction, setRewriteInstruction] = useState("");

  const { mutate: updateDraft, isPending: isUpdating } = useUpdateDraft();
  const { mutate: rewriteDraft, isPending: isRewriting } = useRewriteDraft();
  const { mutate: deleteDraft, isPending: isDeleting } = useDeleteDraft();

  useEffect(() => {
    if (draft) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setContent(draft.content.current);
      setRewriteInstruction("");
    }
  }, [draft]);

  if (!draft) return null;

  const isBusy = isUpdating || isRewriting || isDeleting;

  const handleSave = () => {
    updateDraft({ id: draft._id, content }, { onSuccess: () => onClose() });
  };

  const handleRewrite = () => {
    rewriteDraft(
      { id: draft._id, instruction: rewriteInstruction },
      { onSuccess: (updatedDraft) => setContent(updatedDraft.content.current) },
    );
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this draft?")) {
      deleteDraft(draft._id, {
        onSuccess: () => onDeleted(),
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-semibold text-[#2c3947] truncate pr-4">
            Review Draft: {draft.source.title}
          </h2>
          <button
            onClick={onClose}
            disabled={isBusy}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#547a95]">
              Telegram HTML Content
            </label>
            <textarea
              className="w-full h-48 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#c2a56d] focus:border-transparent resize-none disabled:opacity-50"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isBusy}
            />
          </div>

          {/* AI Rewrite Panel */}
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 space-y-3 mt-4">
            <h3 className="text-sm font-medium text-indigo-900 flex items-center gap-2">
              AI Rewrite
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="E.g., Make it more cynical, shorten it, add emojis..."
                className="flex-1 p-2 text-sm border border-indigo-200 rounded-md focus:ring-1 focus:ring-indigo-400"
                value={rewriteInstruction}
                onChange={(e) => setRewriteInstruction(e.target.value)}
                disabled={isBusy}
              />
              <button
                onClick={handleRewrite}
                disabled={isBusy}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {isRewriting ? "Rewriting..." : "Rewrite"}
              </button>
            </div>
          </div>
          <QuizManager draftId={draft._id} />
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-between bg-gray-50">
          <button
            onClick={handleDelete}
            disabled={isBusy}
            className="px-4 py-2 text-red-600 hover:bg-red-50 font-medium text-sm rounded-md transition-colors disabled:opacity-50"
          >
            Delete Draft
          </button>

          <div className="space-x-3">
            <button
              onClick={onClose}
              disabled={isBusy}
              className="px-4 py-2 text-gray-600 font-medium text-sm hover:bg-gray-100 rounded-md disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isBusy || content === draft.content.current}
              className="px-4 py-2 bg-[#2c3947] text-white font-medium text-sm rounded-md hover:bg-[#1a232c] disabled:opacity-50 transition-colors"
            >
              {isUpdating ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
