import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CategoryBar from "../components/CategoryBar.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import VideoGrid from "../components/VideoGrid.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useVideoActions } from "../hooks/useVideoActions.js";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const CategoryPage = () => {
  const { category } = useParams();
  const { user } = useAuth();
  const interest = user?.preferredCategories?.find((item) => item.toLowerCase() === category?.toLowerCase()) || category;
  const { showToast } = useToast();
  const { saveVideo, likeVideo } = useVideoActions();
  const [videos, setVideos] = useState([]);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const loadCategory = useCallback(async ({ append = false, pageToken = "" } = {}) => {
    append ? setLoadingMore(true) : setLoading(true);
    setError("");

    try {
      const { data } = await api.get(`/videos/category/${category}`, {
        params: { pageToken, maxResults: 12 }
      });
      setVideos((current) => (append ? [...current, ...data.data] : data.data));
      setNextPageToken(data.meta?.nextPageToken || null);
    } catch (categoryError) {
      setError(categoryError.message);
      showToast(categoryError.message, "error");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [category, showToast]);

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  return (
    <div className="mx-auto max-w-[1440px]">
      <CategoryBar />
      <div className="mb-7">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Explore your interest</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{interest}</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Videos picked around the things you enjoy.</p>
      </div>
      <ErrorMessage message={error} />
      {loading ? (
        <LoadingSkeleton count={10} />
      ) : (
        <>
          <VideoGrid videos={videos} onSave={saveVideo} onLike={likeVideo} />
          {nextPageToken && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => loadCategory({ append: true, pageToken: nextPageToken })}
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

export default CategoryPage;
