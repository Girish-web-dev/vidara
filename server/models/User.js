import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const videoSummarySchema = new mongoose.Schema(
  {
    videoId: { type: String, required: true },
    title: { type: String, required: true },
    thumbnail: String,
    channelId: String,
    channelTitle: String,
    channelThumbnail: String,
    categoryId: String,
    duration: String,
    publishedAt: Date,
    viewCount: { type: Number, default: 0 },
    watchProgress: { type: Number, min: 0, max: 100, default: 0 },
    savedAt: Date,
    likedAt: Date,
    watchedAt: Date
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"]
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false
    },
    avatar: {
      type: String,
      default: ""
    },
    preferredCategories: {
      type: [String],
      default: [],
      validate: {
        validator: (preferences) => preferences.length <= 10,
        message: "You can add up to 10 preferences"
      }
    },
    likedVideos: {
      type: [videoSummarySchema],
      default: []
    },
    savedVideos: {
      type: [videoSummarySchema],
      default: []
    },
    watchHistory: {
      type: [videoSummarySchema],
      default: []
    }
  },
  { timestamps: true }
);

userSchema.index({ "savedVideos.videoId": 1 });
userSchema.index({ "likedVideos.videoId": 1 });
userSchema.index({ "watchHistory.videoId": 1 });

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model("User", userSchema);

export default User;
