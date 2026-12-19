import { getCategory } from "../config/categories.js";
import {
  getRelatedVideos,
  getTrendingVideos,
  getVideoDetails,
  getVideosByCategory,
  searchVideos
} from "../services/youtubeService.js";
import { AppError, sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const paginationMeta = (response) => ({
  nextPageToken: response.nextPageToken
});

export const trending = asyncHandler(async (req, res) => {
  const response = await getTrendingVideos({
    pageToken: req.query.pageToken,
    maxResults: req.query.maxResults
  });

  sendSuccess(res, response.items, 200, paginationMeta(response));
});

export const search = asyncHandler(async (req, res) => {
  const query = req.query.q?.trim();

  if (!query) {
    throw new AppError("Search query is required", 400);
  }

  const response = await searchVideos({
    query,
    pageToken: req.query.pageToken,
    maxResults: req.query.maxResults
  });

  sendSuccess(res, response.items, 200, paginationMeta(response));
});

export const byCategory = asyncHandler(async (req, res) => {
  const category = getCategory(req.params.category) || { name: req.params.category };
  const response = await getVideosByCategory({
    category: req.params.category,
    pageToken: req.query.pageToken,
    maxResults: req.query.maxResults
  });

  sendSuccess(res, response.items, 200, {
    ...paginationMeta(response),
    category: category.name
  });
});

export const details = asyncHandler(async (req, res) => {
  const video = await getVideoDetails(req.params.videoId);
  sendSuccess(res, video);
});

export const related = asyncHandler(async (req, res) => {
  const response = await getRelatedVideos({
    videoId: req.params.videoId,
    maxResults: req.query.maxResults
  });

  sendSuccess(res, response.items, 200, paginationMeta(response));
});
