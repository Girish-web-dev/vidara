import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import VideoGrid from "../components/VideoGrid.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useVideoActions } from "../hooks/useVideoActions.js";
import api from "../services/api.js";

const SavedPage = () => {
  const { showToast } = useToast();
  const { likeVideo, removeSaved: removeSavedAction } = useVideoActions();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const { data } = await api.get("/saved");
        setVideos(data.data);
      } catch (savedError) {
        setError(savedError.message);
        showToast(savedError.message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadSaved();
  }, [showToast]);

  const removeSaved = async (video) => {
    if (await removeSavedAction(video.videoId)) {
      setVideos((current) => current.filter((item) => item.videoId !== video.videoId));
    }
  };

  return (
    <div>
      <div className="mb-7 flex items-center gap-3">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Keep for later</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Saved videos</h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Videos you marked for later.
          </p>
        </div>
      </div>
      <ErrorMessage message={error} />
      {loading ? (
        <LoadingSkeleton count={8} />
      ) : videos.length ? (
        <VideoGrid videos={videos} onRemove={removeSaved} onLike={likeVideo} />
      ) : (
        <EmptyState title="No saved videos" message="Save videos from cards or the watch page." />
      )}
    </div>
  );
};

export default SavedPage;
