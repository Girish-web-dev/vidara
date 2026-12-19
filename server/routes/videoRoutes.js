import express from "express";
import {
  byCategory,
  details,
  related,
  search,
  trending
} from "../controllers/videoController.js";
import {
  getLikeState,
  likeVideo,
  unlikeVideo
} from "../controllers/interactionController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/trending", trending);
router.get("/search", search);
router.get("/category/:category", byCategory);
router.post("/:videoId/like", protect, likeVideo);
router.delete("/:videoId/like", protect, unlikeVideo);
router.get("/:videoId/like", protect, getLikeState);
router.get("/:videoId/related", related);
router.get("/:videoId", details);

export default router;
