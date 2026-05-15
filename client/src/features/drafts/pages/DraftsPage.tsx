import { useState } from "react";
import type { Draft } from "../../rss-feed/types/rss-feed-types";
import {
  useDrafts,
  usePostDraft,
} from "../../rss-feed/hooks/use-rss-feed-services";
import { DraftEditorModal } from "../../rss-feed/components/DraftEditorModal";

type FilterStatus = "all" | "pending" | "published" | "discarded";

const DraftsPage = () => {
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [activeDraft, setActiveDraft] = useState<Draft | null>(null);

  const { data: drafts, isLoading } = useDrafts(statusFilter);
  const { mutate: postToChannel, isPending: isPosting } = usePostDraft();
  const [postingId, setPostingId] = useState<string | null>(null);

  const filters: { label: string; value: FilterStatus }[] = [
    { label: "All Drafts", value: "all" },
    { label: "Pending Review", value: "pending" },
    { label: "Published", value: "published" },
    { label: "Discarded", value: "discarded" },
  ];

  const handlePost = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();

    setPostingId(id);
    postToChannel(id, {
      onSettled: () => setPostingId(null),
    });
  };

  return (
    <div className="px-2 h-full overflow-y-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-[#2c3947]">Drafts Manager</h1>
        <p className="text-[#547a95] mt-2">
          Review, edit, and post your generated AI drafts to Telegram.
        </p>
      </header>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 border-b border-gray-200 pb-4">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === filter.value
                ? "bg-[#2c3947] text-white shadow-md"
                : "bg-white text-[#547a95] border border-gray-300 hover:bg-gray-50"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Drafts List */}
      <div className="min-h-100">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse bg-white p-6 rounded-xl border border-gray-100 h-64 shadow-sm"
              ></div>
            ))}
          </div>
        ) : !drafts || drafts.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            No drafts found for this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {drafts.map((draft) => (
              <article
                key={draft._id}
                onClick={() => setActiveDraft(draft)}
                className="bg-white p-5 rounded-xl border border-[#547a95] shadow-sm hover:shadow-md transition-shadow flex flex-col cursor-pointer relative"
              >
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-semibold uppercase tracking-wide
                    ${
                      draft.status === "published"
                        ? "bg-green-100 text-green-700"
                        : draft.status === "discarded"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {draft.status}
                  </span>
                </div>

                <h3 className="font-semibold text-lg text-[#2c3947] leading-tight mb-3 pr-20 line-clamp-2">
                  {draft.source.title}
                </h3>

                <div className="flex-1 bg-gray-50 p-3 rounded-md border border-gray-100 mb-4 overflow-hidden">
                  <p className="text-sm text-gray-600 whitespace-pre-wrap line-clamp-4 font-mono text-xs">
                    {draft.content.current}
                  </p>
                </div>

                <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {new Date(draft.createdAt || "").toLocaleDateString()}
                  </span>

                  {draft.status !== "published" &&
                    draft.status !== "discarded" && (
                      <button
                        onClick={(e) => handlePost(e, draft._id)}
                        disabled={isPosting && postingId === draft._id}
                        className="text-sm px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
                      >
                        {isPosting && postingId === draft._id
                          ? "Posting..."
                          : "🚀 Post to Channel"}
                      </button>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {activeDraft && (
        <DraftEditorModal
          draft={activeDraft}
          onClose={() => setActiveDraft(null)}
          onDeleted={() => setActiveDraft(null)}
        />
      )}
    </div>
  );
};

export default DraftsPage;
