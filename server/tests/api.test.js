import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../app.js";
import User from "../models/User.js";
import VideoInteraction from "../models/VideoInteraction.js";

let mongoServer;

before(async () => {
  process.env.JWT_SECRET = "test_secret_for_vidara";
  process.env.USE_MOCK_YOUTUBE = "true";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
  await User.deleteMany({});
  await VideoInteraction.deleteMany({});
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer?.stop();
});

describe("authentication", () => {
  it("registers a user and returns a token", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Asha Rao",
        email: "asha@example.com",
        password: "password123",
        preferredCategories: ["Technology"]
      })
      .expect(201);

    assert.equal(response.body.success, true);
    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.email, "asha@example.com");
  });

  it("rejects duplicate email registration", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Asha Rao",
      email: "asha@example.com",
      password: "password123"
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Asha Rao",
        email: "asha@example.com",
        password: "password123"
      })
      .expect(409);

    assert.equal(response.body.success, false);
  });

  it("logs in and protects private routes", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Bala Dev",
      email: "bala@example.com",
      password: "password123"
    });

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "bala@example.com", password: "password123" })
      .expect(200);

    await request(app)
      .get("/api/users/profile")
      .set("Authorization", `Bearer ${login.body.data.token}`)
      .expect(200);

    await request(app).get("/api/users/profile").expect(401);
  });
});

describe("video discovery", () => {
  it("returns mock trending videos without a YouTube key", async () => {
    const response = await request(app).get("/api/videos/trending").expect(200);

    assert.equal(response.body.success, true);
    assert.ok(response.body.data.length > 0);
    assert.ok(response.body.data[0].videoId);
  });

  it("searches videos through the YouTube service abstraction", async () => {
    const response = await request(app)
      .get("/api/videos/search")
      .query({ q: "programming" })
      .expect(200);

    assert.equal(response.body.success, true);
    assert.ok(response.body.data.some((video) => video.title.toLowerCase().includes("react")));
  });
});

describe("interactions", () => {
  it("recommends distinct videos and excludes recent watches when alternatives exist", async () => {
    const register = await request(app).post("/api/auth/register").send({
      name: "Mira Chen",
      email: "mira@example.com",
      password: "password123",
      preferredCategories: ["Programming"]
    });
    const token = register.body.data.token;

    const trending = await request(app).get("/api/videos/trending").expect(200);
    const watched = trending.body.data.slice(0, 3);

    for (const video of watched) {
      await request(app)
        .post("/api/history")
        .set("Authorization", `Bearer ${token}`)
        .send({ ...video, watchProgress: 95 })
        .expect(201);
    }

    const recommendations = await request(app)
      .get("/api/recommendations")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    assert.equal(recommendations.body.success, true);
    const ids = recommendations.body.data.map((video) => video.videoId);
    assert.ok(ids.length > 0);
    assert.equal(new Set(ids).size, ids.length);
    for (const video of watched) {
      assert.ok(!ids.includes(video.videoId));
    }
  });

  it("updates watch progress without duplicating history and manages saved videos", async () => {
    const register = await request(app).post("/api/auth/register").send({
      name: "Mira Chen",
      email: "history@example.com",
      password: "password123"
    }).expect(201);
    const authorization = `Bearer ${register.body.data.token}`;
    const trending = await request(app).get("/api/videos/trending").expect(200);
    const [video] = trending.body.data;

    for (const watchProgress of [20, 95]) {
      await request(app).post("/api/history").set("Authorization", authorization)
        .send({ ...video, watchProgress }).expect(201);
    }
    await request(app).post(`/api/saved/${video.videoId}`).set("Authorization", authorization)
      .send(video).expect(201);
    const history = await request(app).get("/api/history").set("Authorization", authorization).expect(200);
    const profile = await request(app).get("/api/users/profile").set("Authorization", authorization).expect(200);
    assert.equal(history.body.data.length, 1);
    assert.equal(history.body.data[0].watchProgress, 95);
    assert.equal(profile.body.data.watchedCount, 1);
    assert.equal(profile.body.data.savedCount, 1);

    await request(app).delete(`/api/saved/${video.videoId}`).set("Authorization", authorization).expect(200);
    await request(app).delete("/api/history").set("Authorization", authorization).expect(200);
    const cleared = await request(app).get("/api/history").set("Authorization", authorization).expect(200);
    assert.equal(cleared.body.data.length, 0);
  });
});

describe("preferences", () => {
  it("persists a cleared list and newly added topics across profile reloads", async () => {
    const register = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Mira Chen",
        email: "mira@example.com",
        password: "password123",
        preferredCategories: ["Cricket", "Travel"]
      })
      .expect(201);
    const authorization = `Bearer ${register.body.data.token}`;

    const saveAndReload = async (preferredCategories) => {
      await request(app)
        .put("/api/users/profile")
        .set("Authorization", authorization)
        .send({ preferredCategories })
        .expect(200);
      const profile = await request(app)
        .get("/api/users/profile")
        .set("Authorization", authorization)
        .expect(200);
      return profile.body.data.preferredCategories;
    };

    assert.deepEqual(await saveAndReload([]), []);
    const updated = await saveAndReload(["  Anime ", "anime", "Street   photography"]);
    assert.deepEqual(updated, ["Anime", "Street photography"]);
  });

  it("stores custom user preferences and caps them at 10", async () => {
    const register = await request(app).post("/api/auth/register").send({
      name: "Nila Shah",
      email: "nila@example.com",
      password: "password123",
      preferredCategories: ["AI", "React", "Cricket"]
    });
    const token = register.body.data.token;

    const preferences = [
      "AI",
      "React",
      "Cricket",
      "Cooking",
      "Travel",
      "Finance",
      "Design",
      "Startups",
      "Music",
      "Fitness",
      "Extra topic"
    ];

    const response = await request(app)
      .put("/api/users/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ preferredCategories: preferences })
      .expect(200);

    assert.deepEqual(response.body.data.preferredCategories, preferences.slice(0, 10));

    const removed = await request(app).put("/api/users/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ preferredCategories: ["React", "Cooking"] }).expect(200);
    assert.deepEqual(removed.body.data.preferredCategories, ["React", "Cooking"]);
  });
});
