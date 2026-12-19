import User from "../models/User.js";
import VideoInteraction from "../models/VideoInteraction.js";
import { getVideoDetails } from "../services/youtubeService.js";
import { AppError, sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const summaryFromVideo = (video, extra = {}) => ({
  videoId: video.videoId,
  title: video.title,
  thumbnail: video.thumbnail,
  channelId: video.channelId,
  channelTitle: video.channelTitle,
  channelThumbnail: video.channelThumbnail,
  categoryId: video.categoryId,
  duration: video.duration,
  publishedAt: video.publishedAt,
  viewCount: video.viewCount,
  ...extra
});

const getSummary = async (videoId, payload = {}, extra = {}) => {
  const source = payload.title ? { ...payload, videoId } : await getVideoDetails(videoId);
  return summaryFromVideo(source, extra);
};

export const getHistory = asyncHandler(async (req, res) => {
  const history = await VideoInteraction.find({
    userId: req.user._id,
    interactionType: { $in: ["WATCH", "COMPLETE"] }
  })
    .sort({ watchedAt: -1 })
    .limit(100)
    .lean();

  sendSuccess(res, history);
});

export const recordHistory = asyncHandler(async (req, res) => {
  const { videoId, watchProgress = 0 } = req.body;

  if (!videoId) {
    throw new AppError("videoId is required", 400);
  }

  const watchedAt = new Date();
  const interactionType = Number(watchProgress) >= 90 ? "COMPLETE" : "WATCH";
  const summary = await getSummary(videoId, req.body, { watchProgress, watchedAt });

  const interaction = await VideoInteraction.findOneAndUpdate(
    { userId: req.user._id, videoId, interactionType: { $in: ["WATCH", "COMPLETE"] } },
    { $set: { ...summary, interactionType, watchedAt } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  const user = await User.findById(req.user._id);
  user.watchHistory = [
    summary,
    ...user.watchHistory.filter((item) => item.videoId !== videoId)
  ].slice(0, 100);
  await user.save();

  sendSuccess(res, interaction, 201);
});

export const removeHistory = asyncHandler(async (req, res) => {
  await VideoInteraction.deleteMany({
    userId: req.user._id,
    videoId: req.params.videoId,
    interactionType: { $in: ["WATCH", "COMPLETE"] }
  });

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { watchHistory: { videoId: req.params.videoId } }
  });

  sendSuccess(res, { videoId: req.params.videoId });
});

export const clearHistory = asyncHandler(async (req, res) => {
  await VideoInteraction.deleteMany({
    userId: req.user._id,
    interactionType: { $in: ["WATCH", "COMPLETE"] }
  });

  await User.findByIdAndUpdate(req.user._id, { $set: { watchHistory: [] } });

  sendSuccess(res, { cleared: true });
});

export const getSaved = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  sendSuccess(
    res,
    [...(user.savedVideos || [])].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
  );
});

export const saveVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const user = await User.findById(req.user._id);

  if (user.savedVideos.some((item) => item.videoId === videoId)) {
    return sendSuccess(res, { saved: true, duplicate: true });
  }

  const savedAt = new Date();
  const summary = await getSummary(videoId, req.body, { savedAt });

  user.savedVideos = [summary, ...user.savedVideos].slice(0, 300);
  await user.save();

  await VideoInteraction.create({
    userId: req.user._id,
    ...summary,
    interactionType: "SAVE",
    watchedAt: savedAt
  });

  return sendSuccess(res, { saved: true, video: summary }, 201);
});

export const removeSaved = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { savedVideos: { videoId: req.params.videoId } }
  });

  await VideoInteraction.deleteMany({
    userId: req.user._id,
    videoId: req.params.videoId,
    interactionType: "SAVE"
  });

  sendSuccess(res, { saved: false, videoId: req.params.videoId });
});

export const likeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const user = await User.findById(req.user._id);

  if (user.likedVideos.some((item) => item.videoId === videoId)) {
    return sendSuccess(res, { liked: true, duplicate: true });
  }

  const likedAt = new Date();
  const summary = await getSummary(videoId, req.body, { likedAt });

  user.likedVideos = [summary, ...user.likedVideos].slice(0, 500);
  await user.save();

  await VideoInteraction.create({
    userId: req.user._id,
    ...summary,
    interactionType: "LIKE",
    watchedAt: likedAt
  });

  return sendSuccess(res, { liked: true, video: summary }, 201);
});

export const unlikeVideo = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { likedVideos: { videoId: req.params.videoId } }
  });

  await VideoInteraction.deleteMany({
    userId: req.user._id,
    videoId: req.params.videoId,
    interactionType: "LIKE"
  });

  sendSuccess(res, { liked: false, videoId: req.params.videoId });
});

export const getLikeState = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  const liked = (user.likedVideos || []).some((item) => item.videoId === req.params.videoId);

  sendSuccess(res, { liked });
});
