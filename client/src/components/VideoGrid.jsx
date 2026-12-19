import EmptyState from "./EmptyState.jsx";
import VideoCard from "./VideoCard.jsx";

const VideoGrid = ({ videos = [], onSave, onLike, onRemove, emptyTitle, emptyMessage, compact = false }) => {
  if (!videos.length) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-x-5 gap-y-9 sm:gap-x-6 sm:gap-y-10">
      {videos.map((video) => (
        <VideoCard
          key={`${video.videoId}-${video.watchedAt || video.savedAt || video.recommendationScore || ""}`}
          video={video}
          onSave={onSave}
          onLike={onLike}
          onRemove={onRemove}
          compact={compact}
        />
      ))}
    </div>
  );
};

export default VideoGrid;
