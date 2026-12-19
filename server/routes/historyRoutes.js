import express from "express";
import {
  clearHistory,
  getHistory,
  recordHistory,
  removeHistory
} from "../controllers/interactionController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.get("/", getHistory);
router.post("/", recordHistory);
router.delete("/:videoId", removeHistory);
router.delete("/", clearHistory);

export default router;
