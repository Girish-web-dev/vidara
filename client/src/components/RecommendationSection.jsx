import VideoCard from "./VideoCard.jsx";

const RecommendationSection = ({ title = "Recommended", videos = [], onSave, onLike }) => (
  <section className="h-max rounded-3xl border border-neutral-200/70 bg-white/60 p-4 dark:border-white/[0.07] dark:bg-white/[0.02] lg:sticky lg:top-28">
    <div className="mb-4 flex items-center justify-between">
      <div>
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">Keep watching</p>
        <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
      </div>
      <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-bold tabular-nums text-neutral-500 dark:bg-white/[0.06] dark:text-neutral-400">{videos.length}</span>
    </div>
    <div className="grid gap-5">
      {videos.map((video) => (
        <VideoCard
          key={`${video.videoId}-related`}
          video={video}
          onSave={onSave}
          onLike={onLike}
          compact
        />
      ))}
    </div>
  </section>
);

export default RecommendationSection;
