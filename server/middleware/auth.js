import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getTokenFromHeader = (authorization = "") => {
  if (!authorization.startsWith("Bearer ")) {
    return null;
  }

  return authorization.split(" ")[1];
};

export const protect = asyncHandler(async (req, res, next) => {
  const token = getTokenFromHeader(req.headers.authorization);

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET || "vidara_dev_secret");
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = getTokenFromHeader(req.headers.authorization);

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "vidara_dev_secret");
    req.user = await User.findById(decoded.id);
  } catch {
    req.user = null;
  }

  return next();
});
