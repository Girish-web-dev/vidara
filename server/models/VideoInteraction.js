import mongoose from "mongoose";

const videoInteractionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    videoId: {
      type: String,
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true
    },
    thumbnail: String,
    channelId: String,
    channelTitle: String,
    channelThumbnail: String,
    publishedAt: Date,
    viewCount: { type: Number, default: 0 },
    categoryId: {
      type: String,
      index: true
    },
    duration: String,
    interactionType: {
      type: String,
      enum: ["WATCH", "LIKE", "SAVE", "COMPLETE"],
      required: true,
      index: true
    },
    watchProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    watchedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

videoInteractionSchema.index({ userId: 1, videoId: 1 });
videoInteractionSchema.index({ userId: 1, watchedAt: -1 });
videoInteractionSchema.index({ userId: 1, categoryId: 1, watchedAt: -1 });

const VideoInteraction = mongoose.model("VideoInteraction", videoInteractionSchema);

export default VideoInteraction;
