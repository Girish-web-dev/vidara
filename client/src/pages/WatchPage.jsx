import { useCallback, useEffect, useMemo, useState } from "react";
import { FiBookmark, FiHeart, FiShare2 } from "react-icons/fi";
import { useParams } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import RecommendationSection from "../components/RecommendationSection.jsx";
import VideoPlayer from "../components/VideoPlayer.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useVideoActions } from "../hooks/useVideoActions.js";
import api from "../services/api.js";
import { absoluteDate, formatViews } from "../utils/format.js";

const WatchPage = () => {
  const { videoId } = useParams();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { saveVideo, likeVideo } = useVideoActions();
  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadVideo = async () => {
      setLoading(true);
      setError("");

      setVideo(null);
      setRelated([]);
      try {
        const detailResponse = await api.get(`/videos/${videoId}`);

        if (!active) {
          return;
        }

        setVideo(detailResponse.data.data);
        api.get(`/videos/${videoId}/related`)
          .then(({ data }) => {
            if (active) setRelated(data.data);
          })
          .catch(() => {});
      } catch (watchError) {
        if (active) {
          setError(watchError.message);
          showToast(watchError.message, "error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadVideo();

    return () => {
      active = false;
    };
  }, [showToast, videoId]);

  const recordProgress = useCallback((watchProgress) => {
    if (!video || !isAuthenticated) return;
    api.post("/history", { ...video, watchProgress }).catch(() => {});
  }, [isAuthenticated, video]);

  const pageUrl = useMemo(() => `${window.location.origin}/watch/${videoId}`, [videoId]);

  const shareVideo = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: video.title, url: pageUrl });
      } else {
        await navigator.clipboard.writeText(pageUrl);
        showToast("Link copied.", "success");
      }
    } catch {
      showToast("Share was cancelled.", "info");
    }
  };

  if (loading) {
    return <LoadingSkeleton count={8} />;
  }

  if (error || !video) {
    return <ErrorMessage message={error || "Video could not be loaded"} />;
  }

  return (
    <div className="mx-auto grid max-w-[1540px] gap-7 xl:grid-cols-[minmax(0,1fr)_370px] xl:gap-8">
      <div className="min-w-0">
        <VideoPlayer videoId={video.videoId} title={video.title} onProgress={recordProgress} />

        <section className="mt-5">
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{video.title}</h1>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200/70 bg-white/70 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.025] sm:p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-12 w-12 flex-none place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-300 to-blue-600 font-bold text-neutral-950 shadow-sm">
                {video.channelTitle?.charAt(0) || "V"}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{video.channelTitle}</p>
                <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                  {formatViews(video.viewCount)} • {absoluteDate(video.publishedAt)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => likeVideo(video)}
                className="focus-ring flex h-10 items-center gap-2 rounded-xl border border-neutral-200/70 bg-white px-3 text-sm font-semibold transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:border-rose-300/20 dark:hover:bg-rose-300/10 dark:hover:text-rose-200"
              >
                <FiHeart />
                <span>Like</span>
              </button>
              <button
                type="button"
                onClick={() => saveVideo(video)}
                className="focus-ring flex h-10 items-center gap-2 rounded-xl border border-neutral-200/70 bg-white px-3 text-sm font-semibold transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-800 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:border-cyan-300/20 dark:hover:bg-cyan-300/10 dark:hover:text-cyan-200"
              >
                <FiBookmark />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={shareVideo}
                className="focus-ring grid h-10 w-10 place-items-center rounded-xl border border-neutral-200/70 bg-white transition hover:border-neutral-300 hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:bg-white/10"
                aria-label="Share"
              >
                <FiShare2 />
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-neutral-200/70 bg-white/65 p-5 dark:border-white/[0.07] dark:bg-white/[0.02]">
            <p className="line-clamp-3 whitespace-pre-line text-sm leading-7 text-neutral-700 dark:text-neutral-300">
              {video.description || "No description available."}
            </p>
          </div>
        </section>
      </div>

      <RecommendationSection
        title="Up Next"
        videos={related}
        onSave={saveVideo}
        onLike={likeVideo}
      />
    </div>
  );
};

export default WatchPage;
