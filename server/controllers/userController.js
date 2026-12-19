import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sanitizePreferences } from "../utils/preferences.js";

const publicProfile = async (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    preferredCategories: user.preferredCategories,
    savedCount: user.savedVideos?.length || 0,
    likedCount: user.likedVideos?.length || 0,
    watchedCount: user.watchHistory?.length || 0
  };
};

export const getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, await publicProfile(req.user));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar, preferredCategories } = req.body;

  if (typeof name === "string") {
    req.user.name = name.trim();
  }

  if (typeof avatar === "string") {
    req.user.avatar = avatar.trim();
  }

  if (Array.isArray(preferredCategories)) {
    req.user.preferredCategories = sanitizePreferences(preferredCategories);
  }

  await req.user.save();

  sendSuccess(res, await publicProfile(req.user));
});
