import axios from "axios";
import { getCategory } from "../config/categories.js";
import { AppError } from "../utils/apiResponse.js";

const youtube = axios.create({
  baseURL: "https://www.googleapis.com/youtube/v3",
  timeout: 10000
});

let nextKeyIndex = 0;

const getYoutubeApiKeys = () => {
  const rawKeys = [
    ...(process.env.YOUTUBE_API_KEYS || "").split(","),
    process.env.YOUTUBE_API_KEY
  ];

  return [...new Set(rawKeys.map((key) => key?.trim()).filter(Boolean))];
};

export const getYoutubeApiKeyCount = () => getYoutubeApiKeys().length;

const shouldUseMock = () =>
  process.env.USE_MOCK_YOUTUBE === "true" || getYoutubeApiKeys().length === 0;

const regionCode = () => process.env.YOUTUBE_REGION || "US";

const resultLimit = (value) => Math.max(1, Math.min(50, Math.floor(Number(value) || 12)));

const getNextApiKey = (keys) => {
  const key = keys[nextKeyIndex % keys.length];
  nextKeyIndex = (nextKeyIndex + 1) % keys.length;
  return key;
};

const getYoutubeErrorReason = (error) => error.response?.data?.error?.errors?.[0]?.reason;

const shouldRetryWithNextKey = (error) => {
  const status = error.response?.status;
  const reason = getYoutubeErrorReason(error);
  const retryableReasons = new Set([
    "accessNotConfigured",
    "dailyLimitExceeded",
    "forbidden",
    "keyInvalid",
    "quotaExceeded",
    "rateLimitExceeded",
    "userRateLimitExceeded"
  ]);

  return !error.response || [400, 403, 429].includes(status) || retryableReasons.has(reason);
};

const parseDuration = (isoDuration = "PT0M") => {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return "0:00";
  }

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  const parts = hours > 0 ? [hours, minutes, seconds] : [minutes, seconds];

  return parts
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, "0")))
    .join(":");
};

const compactNumber = (value) => {
  const number = Number(value || 0);
  if (Number.isNaN(number)) {
    return 0;
  }

  return number;
};

const normalizeVideo = (item) => {
  const id = typeof item.id === "string" ? item.id : item.id?.videoId;
  const snippet = item.snippet || {};
  const thumbnail =
    snippet.thumbnails?.maxres?.url ||
    snippet.thumbnails?.standard?.url ||
    snippet.thumbnails?.high?.url ||
    snippet.thumbnails?.medium?.url ||
    snippet.thumbnails?.default?.url ||
    "";

  return {
    videoId: id,
    title: snippet.title || "Untitled video",
    description: snippet.description || "",
    thumbnail,
    channelId: snippet.channelId || "",
    channelTitle: snippet.channelTitle || "YouTube",
    channelThumbnail: "",
    categoryId: snippet.categoryId || item.categoryId || "",
    duration: parseDuration(item.contentDetails?.duration),
    publishedAt: snippet.publishedAt || new Date().toISOString(),
    viewCount: compactNumber(item.statistics?.viewCount),
    likeCount: compactNumber(item.statistics?.likeCount),
    commentCount: compactNumber(item.statistics?.commentCount)
  };
};

const handleYoutubeError = (error, retryMeta = {}) => {
  const reason = getYoutubeErrorReason(error);
  const status = error.response?.status;
  const message = error.response?.data?.error?.message || error.message;
  const triedMessage =
    retryMeta.totalKeys > 1
      ? ` Tried ${retryMeta.keysTried || retryMeta.totalKeys}/${retryMeta.totalKeys} configured keys.`
      : "";

  if (reason === "quotaExceeded") {
    const appError = new AppError(
      `All available YouTube API keys appear to be quota limited.${triedMessage}`,
      429
    );
    appError.youtubeReason = reason;
    appError.youtubeStatus = status;
    throw appError;
  }

  if (reason === "keyInvalid" || reason === "badRequest" || reason === "accessNotConfigured") {
    const appError = new AppError(`YouTube API key rejected the request.${triedMessage}`, 502);
    appError.youtubeReason = reason;
    appError.youtubeStatus = status;
    throw appError;
  }

  const appError = new AppError(`YouTube API error: ${message}${triedMessage}`, 502);
  appError.youtubeReason = reason;
  appError.youtubeStatus = status;
  throw appError;
};

const youtubeGet = async (path, params = {}) => {
  const keys = getYoutubeApiKeys();

  if (!keys.length) {
    throw new AppError("No YouTube API keys are configured.", 500);
  }

  let lastError;

  for (let attempt = 0; attempt < keys.length; attempt += 1) {
    const key = getNextApiKey(keys);

    try {
      const { data } = await youtube.get(path, {
        params: {
          ...params,
          key
        }
      });

      return data;
    } catch (error) {
      lastError = error;

      if (!shouldRetryWithNextKey(error)) {
        handleYoutubeError(error, {
          keysTried: attempt + 1,
          totalKeys: keys.length
        });
      }
    }
  }

  handleYoutubeError(lastError, {
    keysTried: keys.length,
    totalKeys: keys.length
  });
};

const enrichVideos = async (ids = []) => {
  if (!ids.length) {
    return [];
  }

  const data = await youtubeGet("/videos", {
    part: "snippet,contentDetails,statistics",
    id: ids.join(",")
  });

  return (data.items || []).map(normalizeVideo);
};

const rethrowOperationalError = (error) => {
  if (error.isOperational) {
    throw error;
  }
};

const seedVideos = [
  {
    videoId: "dQw4w9WgXcQ",
    title: "Modern JavaScript Patterns Every Developer Should Know",
    channelTitle: "Vidara Labs",
    categoryId: "27",
    queryTags: ["technology", "programming", "education"],
    duration: "12:45",
    viewCount: 782340,
    publishedAt: "2026-07-14T09:30:00Z"
  },
  {
    videoId: "ysz5S6PUM-U",
    title: "Inside the New Wave of AI Product Design",
    channelTitle: "Future Desk",
    categoryId: "28",
    queryTags: ["technology", "business", "science"],
    duration: "18:20",
    viewCount: 1245021,
    publishedAt: "2026-08-03T12:00:00Z"
  },
  {
    videoId: "jNQXAC9IVRw",
    title: "Build a Full Stack App with React, Express, and MongoDB",
    channelTitle: "Code Studio",
    categoryId: "27",
    queryTags: ["programming", "education", "technology"],
    duration: "31:08",
    viewCount: 935440,
    publishedAt: "2026-06-28T15:00:00Z"
  },
  {
    videoId: "ScMzIvxBSi4",
    title: "Science of Better Sleep Explained",
    channelTitle: "Curious Matter",
    categoryId: "28",
    queryTags: ["science", "education"],
    duration: "9:56",
    viewCount: 540221,
    publishedAt: "2026-05-20T10:10:00Z"
  },
  {
    videoId: "M7lc1UVf-VE",
    title: "Top Travel Mistakes to Avoid This Year",
    channelTitle: "Open Road",
    categoryId: "19",
    queryTags: ["travel"],
    duration: "14:02",
    viewCount: 641900,
    publishedAt: "2026-07-30T18:30:00Z"
  },
  {
    videoId: "aqz-KE-bpKQ",
    title: "Epic Match Highlights and Tactical Breakdown",
    channelTitle: "Field Notes",
    categoryId: "17",
    queryTags: ["sports"],
    duration: "11:24",
    viewCount: 2104100,
    publishedAt: "2026-08-10T20:15:00Z"
  },
  {
    videoId: "kxopViU98Xo",
    title: "Indie Game Worlds That Changed Level Design",
    channelTitle: "Game Craft",
    categoryId: "20",
    queryTags: ["gaming", "technology"],
    duration: "16:12",
    viewCount: 874300,
    publishedAt: "2026-08-01T08:00:00Z"
  },
  {
    videoId: "e-ORhEE9VVg",
    title: "Music Production Tricks for Cleaner Mixes",
    channelTitle: "Sound Table",
    categoryId: "10",
    queryTags: ["music", "education"],
    duration: "22:18",
    viewCount: 1550330,
    publishedAt: "2026-06-02T07:45:00Z"
  },
  {
    videoId: "9bZkp7q19f0",
    title: "Startup Strategy: Finding the Right First Customers",
    channelTitle: "Builder Brief",
    categoryId: "27",
    queryTags: ["business", "education"],
    duration: "19:44",
    viewCount: 423001,
    publishedAt: "2026-04-18T11:35:00Z"
  },
  {
    videoId: "hY7m5jjJ9mM",
    title: "Smart Comedy Writing: Setup, Turn, Payoff",
    channelTitle: "Laugh Track",
    categoryId: "23",
    queryTags: ["comedy", "education"],
    duration: "8:33",
    viewCount: 771230,
    publishedAt: "2026-07-01T16:20:00Z"
  },
  {
    videoId: "L_jWHffIx5E",
    title: "The Movie Scenes That Made Visual Effects Invisible",
    channelTitle: "Frame Study",
    categoryId: "1",
    queryTags: ["movies", "technology"],
    duration: "25:09",
    viewCount: 1894200,
    publishedAt: "2026-05-12T14:10:00Z"
  },
  {
    videoId: "RgKAFK5djSk",
    title: "Understanding the Week's Biggest Global News Stories",
    channelTitle: "Signal Daily",
    categoryId: "25",
    queryTags: ["news", "business"],
    duration: "13:17",
    viewCount: 1022120,
    publishedAt: "2026-08-12T06:15:00Z"
  }
];

const mockThumbnail = (videoId) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

const mockVideo = (video) => ({
  description:
    "A development fallback video returned by Vidara when YouTube credentials are not configured.",
  channelId: `channel-${video.channelTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  channelThumbnail: "",
  likeCount: Math.round(video.viewCount / 24),
  commentCount: Math.round(video.viewCount / 280),
  thumbnail: mockThumbnail(video.videoId),
  ...video
});

const mockCatalog = () => seedVideos.map(mockVideo);

const filterMockVideos = ({ query = "", category = "", videoId = "" } = {}) => {
  const normalizedQuery = query.toLowerCase();
  const categoryConfig = getCategory(category);
  const normalizedCategory = categoryConfig?.slug || category.toLowerCase();

  let videos = mockCatalog();

  if (videoId) {
    videos = videos.filter((video) => video.videoId === videoId);
  }

  if (normalizedCategory) {
    videos = videos.filter(
      (video) =>
        video.queryTags.includes(normalizedCategory) ||
        video.categoryId === categoryConfig?.youtubeCategoryId
    );
  }

  if (normalizedQuery) {
    videos = videos.filter((video) => {
      const haystack = `${video.title} ${video.channelTitle} ${video.queryTags.join(" ")}`.toLowerCase();
      return normalizedQuery
        .split(/\s+/)
        .filter(Boolean)
        .some((term) => haystack.includes(term));
    });
  }

  return videos;
};

const paginate = (items, pageToken, maxResults) => {
  const start = Math.max(0, Number(pageToken) || 0);
  const limit = Math.max(1, Math.min(50, Number(maxResults) || 12));
  const data = items.slice(start, start + limit);
  const nextPageToken = start + limit < items.length ? String(start + limit) : null;

  return { items: data, nextPageToken };
};

export const searchVideos = async ({ query, pageToken, maxResults = 12 }) => {
  maxResults = resultLimit(maxResults);
  if (shouldUseMock()) {
    return paginate(filterMockVideos({ query }), pageToken, maxResults);
  }

  try {
    const data = await youtubeGet("/search", {
      part: "snippet",
      q: query,
      type: "video",
      maxResults,
      pageToken,
      safeSearch: "moderate",
      regionCode: regionCode()
    });

    const ids = (data.items || []).map((item) => item.id.videoId).filter(Boolean);
    return {
      items: await enrichVideos(ids),
      nextPageToken: data.nextPageToken || null
    };
  } catch (error) {
    rethrowOperationalError(error);
    handleYoutubeError(error);
  }
};

export const getTrendingVideos = async ({ pageToken, maxResults = 12 } = {}) => {
  maxResults = resultLimit(maxResults);
  if (shouldUseMock()) {
    return paginate(
      mockCatalog().sort((a, b) => b.viewCount - a.viewCount),
      pageToken,
      maxResults
    );
  }

  try {
    const data = await youtubeGet("/videos", {
      part: "snippet,contentDetails,statistics",
      chart: "mostPopular",
      maxResults,
      pageToken,
      regionCode: regionCode()
    });

    return {
      items: (data.items || []).map(normalizeVideo),
      nextPageToken: data.nextPageToken || null
    };
  } catch (error) {
    rethrowOperationalError(error);
    handleYoutubeError(error);
  }
};

export const getVideosByCategory = async ({ category, pageToken, maxResults = 12 }) => {
  maxResults = resultLimit(maxResults);
  const categoryConfig = getCategory(category);

  if (shouldUseMock()) {
    return paginate(filterMockVideos({ category }), pageToken, maxResults);
  }

  if (!categoryConfig) {
    return searchVideos({ query: category, pageToken, maxResults });
  }

  if (["technology", "science", "programming", "business"].includes(categoryConfig.slug)) {
    return searchVideos({ query: categoryConfig.query, pageToken, maxResults });
  }

  try {
    const data = await youtubeGet("/videos", {
      part: "snippet,contentDetails,statistics",
      chart: "mostPopular",
      videoCategoryId: categoryConfig.youtubeCategoryId,
      maxResults,
      pageToken,
      regionCode: regionCode()
    });

    const items = (data.items || []).map(normalizeVideo);

    if (items.length) {
      return {
        items,
        nextPageToken: data.nextPageToken || null
      };
    }

    return searchVideos({
      query: categoryConfig.query,
      pageToken,
      maxResults
    });
  } catch (error) {
    if (
      error.isOperational &&
      (error.youtubeStatus === 404 || error.message.includes("Requested entity was not found"))
    ) {
      return searchVideos({
        query: categoryConfig.query || categoryConfig.name,
        pageToken,
        maxResults
      });
    }

    rethrowOperationalError(error);
    handleYoutubeError(error);
  }
};

export const getVideoDetails = async (videoId) => {
  if (shouldUseMock()) {
    const [video] = filterMockVideos({ videoId });
    if (!video) {
      throw new AppError("Video not found", 404);
    }
    return video;
  }

  try {
    const [video] = await enrichVideos([videoId]);

    if (!video) {
      throw new AppError("Video not found", 404);
    }

    return video;
  } catch (error) {
    if (error.isOperational) {
      throw error;
    }

    handleYoutubeError(error);
  }
};

export const getRelatedVideos = async ({ videoId, maxResults = 10 }) => {
  const video = await getVideoDetails(videoId);
  const limit = Math.max(1, Math.min(49, Number(maxResults) || 10));
  const response = await searchVideos({ query: video.title, maxResults: limit + 1 });

  return {
    items: response.items.filter((item) => item.videoId !== videoId).slice(0, limit),
    nextPageToken: null
  };
};
