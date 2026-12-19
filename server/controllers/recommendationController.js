import { getRecommendationsForUser } from "../services/recommendationService.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const recommendations = asyncHandler(async (req, res) => {
  const videos = await getRecommendationsForUser(req.user);
  sendSuccess(res, videos);
});
