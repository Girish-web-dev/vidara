import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import SearchBar from "../components/SearchBar.jsx";
import VideoGrid from "../components/VideoGrid.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useVideoActions } from "../hooks/useVideoActions.js";
import api from "../services/api.js";

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const { showToast } = useToast();
  const { saveVideo, likeVideo } = useVideoActions();
  const [videos, setVideos] = useState([]);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const loadSearch = useCallback(async ({ append = false, pageToken = "" } = {}) => {
    if (!query.trim()) {
      setVideos([]);
      return;
    }

    append ? setLoadingMore(true) : setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/videos/search", {
        params: { q: query, pageToken, maxResults: 12 }
      });
      setVideos((current) => (append ? [...current, ...data.data] : data.data));
      setNextPageToken(data.meta?.nextPageToken || null);
    } catch (searchError) {
      setError(searchError.message);
      showToast(searchError.message, "error");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [query, showToast]);

  useEffect(() => {
    loadSearch();
  }, [loadSearch]);

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-6 max-w-3xl md:hidden">
        <SearchBar initialValue={query} />
      </div>
      <div className="mb-7">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Explore something new</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Search results</h1>
        {query && <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Showing videos for <span className="font-semibold text-neutral-900 dark:text-neutral-100">“{query}”</span></p>}
      </div>

      <ErrorMessage message={error} />

      {!query ? (
        <EmptyState title="Search Vidara" message="Type a query to find videos through the backend YouTube service." />
      ) : loading ? (
        <LoadingSkeleton count={10} />
      ) : (
        <>
          <VideoGrid
            videos={videos}
            onSave={saveVideo}
            onLike={likeVideo}
            emptyTitle="No results"
            emptyMessage="Try a broader search term."
          />
          {nextPageToken && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => loadSearch({ append: true, pageToken: nextPageToken })}
                disabled={loadingMore}
                className="focus-ring h-11 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-cyan-300 disabled:opacity-60"
              >
                {loadingMore ? "Loading" : "Load More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;
