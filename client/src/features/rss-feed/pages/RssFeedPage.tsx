import { useState } from "react";
import {
  useFeedItems,
  useFeedSources,
  useGenerateDraft,
} from "../hooks/use-rss-feed-services";
import type { Draft, FeedItem } from "../types/rss-feed-types";
import { DraftEditorModal } from "../components/DraftEditorModal";

const RssFeedPage = () => {
  const [selectedFeedUrl, setSelectedFeedUrl] = useState<string | null>(null);

  const { data: sources, isLoading: isLoadingSources } = useFeedSources();
  const {
    data: feedItems,
    isLoading: isLoadingItems,
    isFetching,
  } = useFeedItems(selectedFeedUrl);
  const { mutate: generateDraft } = useGenerateDraft();
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [activeDraft, setActiveDraft] = useState<Draft | null>(null);

  const handleGenerate = (item: FeedItem) => {
    setGeneratingId(item.link);

    generateDraft(item, {
      onSuccess: (data) => {
        // Open the modal automatically when generation finishes
        setActiveDraft(data.draft);
      },
      onSettled: () => {
        setGeneratingId(null);
      },
    });
  };
  return (
    <div className="px-2 h-full overflow-y-auto">
      <header className="mb-4">
        <h1 className="text-3xl font-bold text-[#2c3947]">
          Content Ingestion
        </h1>
        <p className="text-[#547a95] mt-2">
          Select a source to view the latest industry updates.
        </p>
      </header>

      {/* Source Selection Navigation */}
      <div className="flex flex-wrap gap-3 mb-4">
        {isLoadingSources ? (
          <div className="animate-pulse h-10 w-full bg-gray-200 rounded-md"></div>
        ) : (
          sources?.map((source) => (
            <button
              key={source.id}
              onClick={() => setSelectedFeedUrl(source.url)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedFeedUrl === source.url
                  ? "bg-[#c2a56d] text-white shadow-md"
                  : "bg-white text-[#2c3947] border border-[#547a95] hover:bg-gray-50"
              }`}
            >
              {source.name}
            </button>
          ))
        )}
      </div>

      <div className="min-h-100">
        {!selectedFeedUrl && (
          <div className="w-full h-100 flex items-center justify-center">
            <div className="flex items-center justify-center h-full text-gray-400">
              Select a feed source above to view articles.
            </div>
          </div>
        )}

        {(isLoadingItems || isFetching) && selectedFeedUrl && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="animate-pulse bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-48"
              ></div>
            ))}
          </div>
        )}

        {!isLoadingItems && !isFetching && feedItems && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-3">
            {feedItems.map((item, index) => (
              <article
                key={index}
                className="bg-white p-6 rounded-xl border border-[#547a95] shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-xl  text-[#2c3947] leading-tight mb-2 line-clamp-2 min-h-11.25">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#547a95] mb-4 line-clamp-3">
                    {item.contentSnippet}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {new Date(item.pubDate).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleGenerate(item)}
                    disabled={generatingId === item.link}
                    className="text-sm px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-md hover:bg-indigo-100 disabled:opacity-50"
                  >
                    {generatingId === item.link
                      ? "Generating..."
                      : "Generate Draft"}
                  </button>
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
          onDeleted={() => {
            setActiveDraft(null);
          }}
        />
      )}
    </div>
  );
};

export default RssFeedPage;
