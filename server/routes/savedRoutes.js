import express from "express";
import {
  getSaved,
  removeSaved,
  saveVideo
} from "../controllers/interactionController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.get("/", getSaved);
router.post("/:videoId", saveVideo);
router.delete("/:videoId", removeSaved);

export default router;
