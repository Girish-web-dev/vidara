import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError, sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sanitizePreferences } from "../utils/preferences.js";

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || "vidara_dev_secret", {
    expiresIn: "7d"
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  preferredCategories: user.preferredCategories,
  savedCount: user.savedVideos?.length || 0,
  likedCount: user.likedVideos?.length || 0,
  watchedCount: user.watchHistory?.length || 0
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, preferredCategories = [] } = req.body;

  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    preferredCategories: sanitizePreferences(preferredCategories)
  });

  sendSuccess(
    res,
    {
      token: signToken(user._id),
      user: sanitizeUser(user)
    },
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  sendSuccess(res, {
    token: signToken(user._id),
    user: sanitizeUser(user)
  });
});

export const me = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    user: sanitizeUser(req.user)
  });
});
