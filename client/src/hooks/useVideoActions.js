import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import api from "../services/api.js";

const interactionPayload = (video) => ({
  title: video.title,
  thumbnail: video.thumbnail,
  channelId: video.channelId,
  channelTitle: video.channelTitle,
  channelThumbnail: video.channelThumbnail,
  categoryId: video.categoryId,
  duration: video.duration,
  publishedAt: video.publishedAt,
  viewCount: video.viewCount
});

export const useVideoActions = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const requireAuth = () => {
    if (isAuthenticated) {
      return true;
    }

    showToast("Log in to save, like, and personalize Vidara.", "info");
    navigate("/login");
    return false;
  };

  const saveVideo = async (video) => {
    if (!requireAuth()) {
      return;
    }

    try {
      const { data } = await api.post(`/saved/${video.videoId}`, interactionPayload(video));
      showToast(data.data.duplicate ? "Already saved." : "Saved for later.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const removeSaved = async (videoId) => {
    try {
      await api.delete(`/saved/${videoId}`);
      showToast("Removed from saved videos.", "success");
      return true;
    } catch (error) {
      showToast(error.message, "error");
      return false;
    }
  };

  const likeVideo = async (video) => {
    if (!requireAuth()) {
      return;
    }

    try {
      const { data } = await api.post(`/videos/${video.videoId}/like`, interactionPayload(video));
      showToast(data.data.duplicate ? "Already liked." : "Added to liked videos.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const unlikeVideo = async (videoId) => {
    try {
      await api.delete(`/videos/${videoId}/like`);
      showToast("Removed from liked videos.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  return {
    saveVideo,
    removeSaved,
    likeVideo,
    unlikeVideo
  };
};
