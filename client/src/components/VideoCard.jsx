import { Link } from "react-router-dom";
import { FiBookmark, FiHeart, FiPlay, FiTrash2 } from "react-icons/fi";
import { formatDate, formatViews } from "../utils/format.js";

const VideoCard = ({ video, onSave, onLike, onRemove, compact = false }) => {
  const videoUrl = `/watch/${video.videoId}`;
  const handleAction = (event, action) => {
    event.preventDefault();
    event.stopPropagation();
    action?.(video);
  };

  return (
    <article className="group min-w-0">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-200 ring-1 ring-black/[0.04] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-xl group-hover:shadow-neutral-950/10 dark:bg-[#191e28] dark:ring-white/[0.06] dark:group-hover:shadow-black/30">
        <Link to={videoUrl} aria-label={`Watch ${video.title}`} className="focus-ring absolute inset-0 z-0 block overflow-hidden rounded-2xl">
          {video.thumbnail && (
            <img
              src={video.thumbnail}
              alt=""
              loading="lazy"
              onError={(event) => { event.currentTarget.style.display = "none"; }}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.045]"
            />
          )}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/[0.08] opacity-70 transition group-hover:opacity-100" />
          <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 scale-90 place-items-center rounded-full bg-white/90 text-neutral-950 opacity-0 shadow-xl backdrop-blur transition duration-200 group-hover:scale-100 group-hover:opacity-100">
            <FiPlay className="ml-0.5 h-5 w-5 fill-current" />
          </span>
          {video.duration && (
            <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/75 px-2 py-1 text-[11px] font-bold tabular-nums text-white backdrop-blur-sm">
              {video.duration}
            </span>
          )}
        </Link>
        <div className="absolute right-2.5 top-2.5 z-10 flex gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {(onSave || onRemove) && (
            <button
              type="button"
              aria-label={onRemove ? "Remove saved video" : "Save video"}
              title={onRemove ? "Remove from saved" : "Save for later"}
              onClick={(event) => handleAction(event, onRemove || onSave)}
              className="focus-ring grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-black/55 text-white shadow-sm backdrop-blur-md transition hover:scale-105 hover:bg-cyan-400 hover:text-neutral-950"
            >
              {onRemove ? <FiTrash2 className="h-4 w-4" /> : <FiBookmark className="h-4 w-4" />}
            </button>
          )}
          {onLike && (
            <button
              type="button"
              aria-label="Like video"
              title="Like"
              onClick={(event) => handleAction(event, onLike)}
              className="focus-ring grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-black/55 text-white shadow-sm backdrop-blur-md transition hover:scale-105 hover:bg-rose-500 hover:text-white"
            >
              <FiHeart className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3.5 flex gap-3">
        <div className="grid h-10 w-10 flex-none place-items-center overflow-hidden rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-sm font-bold text-white shadow-sm ring-2 ring-white dark:ring-[#11151d]">
          {video.channelThumbnail ? (
            <img src={video.channelThumbnail} alt="" className="h-full w-full object-cover" />
          ) : (
            video.channelTitle?.charAt(0)?.toUpperCase() || "V"
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Link to={videoUrl} className="focus-ring block rounded font-semibold leading-snug text-neutral-900 transition hover:text-cyan-700 dark:text-neutral-100 dark:hover:text-cyan-300">
            <h3 className={`line-clamp-2 ${compact ? "text-sm" : "text-[15px]"}`}>
              {video.title}
            </h3>
          </Link>
          <p className="mt-1.5 truncate text-[13px] text-neutral-600 dark:text-neutral-400">
            {video.channelTitle}
          </p>
          <p className="mt-0.5 text-xs text-neutral-500">
            {formatViews(video.viewCount)} <span className="mx-0.5">·</span> {formatDate(video.publishedAt || video.watchedAt)}
          </p>
        </div>
      </div>
    </article>
  );
};

export default VideoCard;
