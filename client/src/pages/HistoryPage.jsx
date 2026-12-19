import { useCallback, useEffect, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import VideoCard from "../components/VideoCard.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useVideoActions } from "../hooks/useVideoActions.js";
import api from "../services/api.js";
import { absoluteDate } from "../utils/format.js";

const HistoryPage = () => {
  const { showToast } = useToast();
  const { saveVideo, likeVideo } = useVideoActions();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/history");
      setHistory(data.data);
    } catch (historyError) {
      setError(historyError.message);
      showToast(historyError.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const removeItem = async (videoId) => {
    try {
      await api.delete(`/history/${videoId}`);
      setHistory((current) => current.filter((item) => item.videoId !== videoId));
      showToast("Removed from history.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const clearAll = async () => {
    try {
      await api.delete("/history");
      setHistory([]);
      showToast("History cleared.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Your watchlist</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Watch history</h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Recent activity used by your Vidara recommendations.
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="focus-ring flex h-10 items-center gap-2 rounded-xl border border-neutral-300/80 px-4 text-sm font-semibold transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-white/10 dark:hover:border-rose-300/20 dark:hover:bg-rose-300/10 dark:hover:text-rose-200"
          >
            <FiTrash2 />
            <span>Clear</span>
          </button>
        )}
      </div>

      <ErrorMessage message={error} />
      {loading ? (
        <LoadingSkeleton count={8} />
      ) : history.length === 0 ? (
        <EmptyState title="No watch history" message="Videos you watch will appear here." />
      ) : (
        <div className="grid gap-5">
          {history.map((item) => (
            <div
              key={`${item.videoId}-${item.watchedAt}`}
              className="grid gap-4 rounded-3xl border border-neutral-200/70 bg-white/65 p-4 dark:border-white/[0.07] dark:bg-white/[0.02] md:grid-cols-[minmax(240px,360px)_1fr] md:gap-6 md:p-5"
            >
              <VideoCard video={item} onSave={saveVideo} onLike={likeVideo} compact />
              <div className="flex flex-col justify-between gap-3">
                <div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    Watched {absoluteDate(item.watchedAt)}
                  </p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                    <div
                      className="h-full bg-cyan-500"
                      style={{ width: `${Math.max(8, item.watchProgress || 12)}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.videoId)}
                  className="focus-ring flex h-10 w-max items-center gap-2 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950"
                >
                  <FiTrash2 />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
