import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiPlay, FiTrendingUp } from "react-icons/fi";
import CategoryBar from "../components/CategoryBar.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import VideoGrid from "../components/VideoGrid.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useVideoActions } from "../hooks/useVideoActions.js";
import api from "../services/api.js";

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const { saveVideo, likeVideo } = useVideoActions();
  const [recommendations, setRecommendations] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const featured = recommendations[0] || trending[0];

  useEffect(() => {
    let active = true;

    const loadHome = async () => {
      setLoading(true);
      setError("");

      try {
        const trendingRequest = api.get("/videos/trending?maxResults=12");
        const recommendationRequest = isAuthenticated ? api.get("/recommendations") : trendingRequest;
        const historyRequest = isAuthenticated ? api.get("/history") : Promise.resolve(null);

        const [trendingResult, recommendationResult, historyResult] = await Promise.allSettled([
          trendingRequest,
          recommendationRequest,
          historyRequest
        ]);

        if (!active) {
          return;
        }

        const trendingData =
          trendingResult.status === "fulfilled" ? trendingResult.value.data.data : [];
        const recommendationData =
          recommendationResult.status === "fulfilled"
            ? recommendationResult.value.data.data
            : trendingData;

        setTrending(trendingData);
        setRecommendations(recommendationData);
        setRecent(
          historyResult.status === "fulfilled" ? historyResult.value?.data?.data?.slice(0, 6) || [] : []
        );

        if (trendingResult.status === "rejected" && recommendationResult.status === "rejected") {
          throw trendingResult.reason;
        }

        if (recommendationResult.status === "rejected") {
          showToast("Recommendations are using trending videos while YouTube recovers.", "info");
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
          showToast(loadError.message, "error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHome();

    return () => {
      active = false;
    };
  }, [isAuthenticated, showToast]);

  return (
    <div className="mx-auto max-w-[1440px]">
      <CategoryBar />

      <section
        className="home-hero mb-12 flex items-end rounded-[1.75rem] border border-neutral-200/70 shadow-2xl shadow-neutral-950/10 dark:border-white/[0.08] dark:shadow-black/40 sm:items-center"
        style={featured?.thumbnail ? { backgroundImage: `url("${featured.thumbnail}")` } : undefined}
      >
        <div className="relative z-10 w-full max-w-3xl px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-100 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
            {user ? "YOUR PERSONALIZED CHANNEL" : "YOUR DAILY VIDEO EDITION"}
          </div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.6rem]">
            {featured?.title || "A little more of what you love."}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-200/85 sm:text-base">
            {featured
              ? `${featured.channelTitle || "Recommended for you"} · ${user ? "Picked around your interests and viewing habits." : "Explore the videos people are watching today."}`
              : "Explore videos picked around the things that make you curious."}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {featured ? (
              <Link
                to={`/watch/${featured.videoId}`}
                className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-neutral-950 shadow-lg shadow-cyan-950/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                <FiPlay className="fill-current" /> Watch now
              </Link>
            ) : (
              <Link to={user ? "/profile" : "/register"} className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-neutral-950">
                {user ? "Choose your interests" : "Create your account"}<FiArrowRight />
              </Link>
            )}
            <a href="#picked-for-you" className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/[0.14]">
              Explore the feed <FiArrowRight />
            </a>
          </div>
        </div>
      </section>

      <section id="picked-for-you" className="mb-12 scroll-mt-28">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">A little more you</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {user ? `Picked for ${user.name}` : "Popular right now"}
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              {user ? "Fresh videos shaped by your interests and watch history." : "A handpicked mix of videos to get you started."}
            </p>
          </div>
          {user && <Link to="/profile" className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-cyan-700 hover:text-cyan-600 dark:text-cyan-300">Tune your interests <FiArrowRight /></Link>}
        </div>
        <ErrorMessage message={error} />
        {loading ? (
          <LoadingSkeleton count={8} />
        ) : (
          <VideoGrid
            videos={featured && recommendations.length > 1 ? recommendations.slice(1) : recommendations}
            onSave={saveVideo}
            onLike={likeVideo}
            emptyTitle={user ? "Your feed is taking shape" : "No videos found"}
            emptyMessage={user ? "Watch a few videos and your picks will start to feel more like you." : "Check your connection and try again."}
          />
        )}
      </section>

      {recent.length > 0 && (
        <section className="mb-12">
          <div className="mb-5">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">Back where you left off</p>
            <h2 className="text-2xl font-bold tracking-tight">Continue watching</h2>
          </div>
          <VideoGrid videos={recent} onSave={saveVideo} onLike={likeVideo} compact />
        </section>
      )}

      <section className="pb-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-400/10 dark:text-orange-300"><FiTrendingUp /></span>
          <div>
            <p className="mb-0.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-300">The conversation</p>
            <h2 className="text-2xl font-bold tracking-tight">Trending today</h2>
          </div>
        </div>
        {loading ? (
          <LoadingSkeleton count={6} />
        ) : (
          <VideoGrid videos={trending} onSave={saveVideo} onLike={likeVideo} />
        )}
      </section>
    </div>
  );
};

export default HomePage;
