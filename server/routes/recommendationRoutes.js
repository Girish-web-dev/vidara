import express from "express";
import { recommendations } from "../controllers/recommendationController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, recommendations);

export default router;
