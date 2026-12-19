import { categories, getCategory, getCategoryByYoutubeId } from "../config/categories.js";
import VideoInteraction from "../models/VideoInteraction.js";
import { getTrendingVideos, getVideosByCategory, searchVideos } from "./youtubeService.js";

const interactionWeights = {
  WATCH: 1,
  COMPLETE: 2,
  LIKE: 3,
  SAVE: 4
};

const daysSince = (date) => {
  const timestamp = new Date(date || Date.now()).getTime();
  if (!Number.isFinite(timestamp)) {
    return 0;
  }
  return Math.max(0, (Date.now() - timestamp) / 86400000);
};

const normalizeCategory = (value) => {
  const category = getCategory(value) || getCategoryByYoutubeId(value);
  return category?.slug || String(value || "general").toLowerCase();
};

const isKnownCategorySlug = (value) => categories.some((category) => category.slug === value);

const cleanPreference = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();

const buildCategoryScores = (user, interactions) => {
  const scores = {};

  for (const preferred of user.preferredCategories || []) {
    const knownCategory = getCategory(preferred);
    const preferenceKey = knownCategory?.slug || cleanPreference(preferred);

    if (preferenceKey) {
      scores[preferenceKey] = (scores[preferenceKey] || 0) + 5;
    }
  }

  for (const interaction of interactions) {
    const slug = normalizeCategory(interaction.categoryId);
    const weight = interactionWeights[interaction.interactionType] || 1;
    const recency = Math.max(0.4, 1 - daysSince(interaction.watchedAt) / 120);
    scores[slug] = (scores[slug] || 0) + weight * recency;
  }

  return scores;
};

const getTopPreferences = (scores) => {
  const ranked = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([slug]) => slug);

  return ranked.slice(0, 4);
};

const fetchPreferenceVideos = async (preference) => {
  try {
    return isKnownCategorySlug(preference)
      ? await getVideosByCategory({ category: preference, maxResults: 8 })
      : await searchVideos({ query: preference, maxResults: 8 });
  } catch {
    return { items: [], nextPageToken: null };
  }
};

const scoreVideo = (video, categoryScores, interactions, user) => {
  const categorySlug = normalizeCategory(video.categoryId);
  const categoryPreferenceScore = categoryScores[categorySlug] || 0;
  const text = `${video.title} ${video.description} ${video.channelTitle}`.toLowerCase();
  const customPreferenceScore = (user.preferredCategories || []).reduce((score, preference) => {
    const key = cleanPreference(preference);
    const knownCategory = getCategory(preference);

    if (!key || knownCategory) {
      return score;
    }

    return text.includes(key) ? score + 2.5 : score;
  }, 0);
  const viewedChannels = new Set(interactions.map((item) => item.channelId).filter(Boolean));
  const interactionScore = viewedChannels.has(video.channelId) ? 1.5 : 0;
  const recencyScore = Math.max(0, 3 - daysSince(video.publishedAt) / 30);
  const popularityScore = Math.min(4, Math.log10((video.viewCount || 1) + 1) / 2);
  const savedBoost = (user.savedVideos || []).some((item) => item.channelId === video.channelId) ? 1 : 0;
  const likedBoost = (user.likedVideos || []).some((item) => item.channelId === video.channelId) ? 1.2 : 0;

  return (
    categoryPreferenceScore +
    customPreferenceScore +
    interactionScore +
    recencyScore +
    popularityScore +
    savedBoost +
    likedBoost
  );
};

export const getRecommendationsForUser = async (user) => {
  const interactions = await VideoInteraction.find({ userId: user._id })
    .sort({ watchedAt: -1 })
    .limit(200)
    .lean();

  const recentlyWatched = new Set(
    interactions
      .filter((item) => ["WATCH", "COMPLETE"].includes(item.interactionType) && daysSince(item.watchedAt) < 21)
      .map((item) => item.videoId)
  );

  const categoryScores = buildCategoryScores(user, interactions);
  const chosenPreferences = (user.preferredCategories || []).map(cleanPreference).filter(Boolean);
  const topPreferences = [...new Set([...chosenPreferences, ...getTopPreferences(categoryScores)])];

  const [preferenceResponses, trending] = await Promise.all([
    Promise.all(topPreferences.map(fetchPreferenceVideos)),
    getTrendingVideos({ maxResults: 8 }).catch(() => ({ items: [], nextPageToken: null }))
  ]);

  const unique = new Map();

  for (const video of [...preferenceResponses.flatMap((response) => response.items), ...trending.items]) {
    if (!recentlyWatched.has(video.videoId)) {
      unique.set(video.videoId, video);
    }
  }

  const ranked = Array.from(unique.values())
    .map((video) => ({
      ...video,
      recommendationScore: Number(scoreVideo(video, categoryScores, interactions, user).toFixed(3))
    }))
    .sort((a, b) => b.recommendationScore - a.recommendationScore || a.title.localeCompare(b.title));

  if (!ranked.length) {
    return trending.items;
  }

  return ranked.slice(0, 24);
};
