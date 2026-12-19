# Vidara

Vidara is a personalized video discovery app built with MongoDB, Express, React, and Node.js. Viewers can follow specific interests such as *street photography* or *anime*, change those interests at any time, and find videos they saved or started watching.

[Setup](#setup-and-installation) · [Run locally](#running-the-application) · [Screenshots and demo](#screenshots-and-demo) · [AI development experience](#ai-development-experience-with-code0) · [Five Code0 activities](#code0-development-activities)

## Features and functionality

- **Discover videos.** Browse trending videos, search by keyword, and open related videos alongside the embedded YouTube player.
- **Choose your interests.** Add up to 10 topics at registration or in Profile. Type a topic and press Enter, paste a comma-separated list, remove individual topics, or clear the list.
- **Personalize the feed.** Vidara combines selected interests with recent watches, completions, likes, and saves to rank recommendations.
- **Keep a personal library.** Sign in to save videos, review watch progress, and remove individual entries or clear your history.
- **Switch themes.** Use the responsive layout in light or dark mode.

## Technologies used

| Area | Tools |
| --- | --- |
| Web client | React 18, React Router, Vite, Tailwind CSS, Axios |
| REST API | Node.js, Express 4, JWT, bcryptjs, Helmet, rate limiting |
| Database | MongoDB and Mongoose |
| Video discovery and playback | YouTube Data API v3, YouTube IFrame Player API, sample catalog |
| Testing and code quality | Node.js test runner, Supertest, mongodb-memory-server, ESLint |
| Development assistance | [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) |

## Application architecture

```mermaid
flowchart LR
    UI[React client] -->|JSON over HTTP| API[Express API]
    API -->|Mongoose| DB[(MongoDB)]
    API --> Rank[Recommendation service]
    Rank --> DB
    Rank --> Videos[Video service]
    API --> Videos
    Videos --> Live[YouTube Data API]
    Videos --> Sample[Sample catalog]
    UI --> Player[YouTube embedded player]
```

The [React client](client/src/App.jsx) sends requests through a shared [Axios client](client/src/services/api.js). The [Express app](server/app.js) validates requests and checks bearer tokens on private routes. Passwords are hashed with bcrypt. YouTube API keys stay on the server.

MongoDB stores profile settings and activity summaries in [User](server/models/User.js). [VideoInteraction](server/models/VideoInteraction.js) records watches, completions, likes, and saves. Updating watch progress for the same video updates the existing history entry.

The [recommendation service](server/services/recommendationService.js) combines chosen topics and up to 200 recent interactions with trending results. It removes duplicates, filters videos watched in the last 21 days, and ranks up to 24 results by relevance, channel activity, freshness, and popularity. If no candidates remain, it falls back to trending videos.

<details>
<summary>API endpoints</summary>

All paths below start with `/api`. Private requests use `Authorization: Bearer <token>`. Successful responses include `success` and `data`. Errors include `success: false` and a `message`.

| Area | Routes |
| --- | --- |
| Service status | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Profile | `GET /users/profile`, `PUT /users/profile` |
| Discovery | `GET /videos/trending`, `GET /videos/search?q=programming`, `GET /videos/category/:category` |
| Playback | `GET /videos/:videoId`, `GET /videos/:videoId/related` |
| Likes | `GET`, `POST`, `DELETE` on `/videos/:videoId/like` |
| Saved videos | `GET /saved`, `POST /saved/:videoId`, `DELETE /saved/:videoId` |
| History | `GET /history`, `POST /history`, `DELETE /history/:videoId`, `DELETE /history` |
| Recommendations | `GET /recommendations` |

</details>

## Setup and installation

Install Git, Node.js 20 or later, and npm. The local setup downloads MongoDB on first use and works without a YouTube API key.

1. Clone the repository and install both npm workspaces.

   ```bash
   git clone https://github.com/Girish-web-dev/vidara.git
   cd vidara
   npm ci
   ```

2. Copy the example settings in a fresh checkout. On macOS or Linux, use `cp` in place of `Copy-Item`.

   ```powershell
   Copy-Item server/.env.example server/.env
   Copy-Item client/.env.example client/.env
   ```

3. Generate a private signing secret.

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

4. In `server/.env`, set these values and replace the placeholder with the generated secret. Leave `client/.env` at its default of `VITE_API_URL=http://localhost:5000/api`.

   ```dotenv
   USE_LOCAL_MONGODB=true
   USE_MOCK_YOUTUBE=true
   JWT_SECRET=replace_with_the_generated_secret
   ```

Local data persists in `.data/mongodb`. For MongoDB Atlas, set `USE_LOCAL_MONGODB=false` and supply `MONGO_URI` in `server/.env`.

For live video results, set `USE_MOCK_YOUTUBE=false` and supply `YOUTUBE_API_KEY` or a comma-separated `YOUTUBE_API_KEYS` list. The server removes duplicate keys, rotates distinct keys in round-robin order, and retries eligible failures. Keep credentials out of the client and version control.

## Running the application

From the repository root, start the API and client together.

```bash
npm run dev
```

Open [Vidara](http://localhost:5173) and check [API health](http://localhost:5000/api/health). A working local setup reports `database` as `connected` and `youtubeMode` as `mock`. Stop both processes with Ctrl+C.

If port 5000 or 5173 is busy, check whether Vidara is already running. On Windows, `npm run dev:fresh` attempts to stop this checkout's existing development processes before restarting them.

### Tests and build

| Command | What it checks |
| --- | --- |
| `npm test` | Runs nine API tests against a temporary MongoDB instance and the sample catalog. |
| `npm run lint` | Checks the React code with ESLint. |
| `npm run build` | Builds the production client in `client/dist`. |

The [API tests](server/tests/api.test.js) cover authentication, duplicate registration, protected routes, discovery, interest updates, watch history, saved videos, and recommendations.

### Known limitations

Live discovery depends on YouTube quota and availability. The sample catalog uses example metadata, so titles can differ from the embedded content. Thumbnails and playback still require internet access. Recommendations use a weighted ranking formula and can be less varied for new accounts or uncommon topics.

## Screenshots and demo

Follow the [two-minute walkthrough](docs/DEMO.md) to create an account, update interests, save a video, and check history.

**Home feed** · A guest can browse live trending results before signing in.

![Vidara home page with a featured video, search bar, and trending videos](docs/screenshots/home.png)

**Profile and interests** · This test account has five custom topics. Each topic can be removed individually.

![Profile showing five editable interests, the add button, and Save Changes](docs/screenshots/profile.png)

## AI development experience with Code0

I used the **[Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** in VS Code. Its **Functions** view generated feature summaries and mapped dependencies across the React pages, shared components, Express routes, controllers, and services.

The maps helped me decide which files to inspect together. For example, the profile screen showed which topics were selected, but a separate read from MongoDB was needed to prove that removing a topic persisted. I checked each finding against the source and used browser renders or API tests to verify the behavior.

## Code0 development activities

### 1. Debugging the home page

- **How Code0 helped.** The *Video browsing and accounts* map traced the home route from [App.jsx](client/src/App.jsx) through [HomePage.jsx](client/src/pages/HomePage.jsx) to the video grid.
- **Independent check.** I found that the featured video was read before React initialized the recommendation and trending lists. I moved that calculation below the state hooks, built the client, and opened the home page with live data.
- **Outcome.** The [home screenshot](docs/screenshots/home.png) shows the featured video and populated grid after the fix.

### 2. Verifying editable interests

- **How Code0 helped.** The *Video browsing and playback* map identified the shared [PreferenceEditor](client/src/components/PreferenceEditor.jsx) used by registration and profile editing.
- **Independent check.** I compared the editor with the [server validation](server/utils/preferences.js). I submitted 11 topics, cleared the list, and added topics with repeated spaces and mixed-case duplicates. I fetched the profile again after saving.
- **Outcome.** The API kept the first 10 valid topics, persisted an empty list, and returned only `Anime` and `Street photography` after the replacement test.

### 3. Checking account access

- **How Code0 helped.** The *Video and account management* summary connected the [authentication routes](server/routes/authRoutes.js) and [profile routes](server/routes/userRoutes.js) to the token checks.
- **Independent check.** I tested registration, a duplicate email, login, and profile requests with and without a bearer token.
- **Outcome.** Registration returned `201`, the duplicate returned `409`, and the profile returned `401` without a token and `200` with a valid one.

### 4. Testing watch history and saved videos

- **How Code0 helped.** The *Video platform operations* map connected the history and saved routes to the [interaction controller](server/controllers/interactionController.js) and both MongoDB models.
- **Independent check.** I posted 20% and then 95% progress for one video, saved it, and read back the history and profile. I then removed the save and cleared history.
- **Outcome.** History contained one entry at 95%. The profile counted one watched video and one save. Clearing history returned an empty list on the next read.

### 5. Checking recommendation filtering

- **How Code0 helped.** The *Video recommendations and authentication* map showed how the [recommendation controller](server/controllers/recommendationController.js) calls the ranking service and where the [video service](server/services/youtubeService.js) supplies candidates.
- **Independent check.** I recorded three videos at 95% progress, requested `/api/recommendations`, and compared the returned video IDs with one another and with the watched IDs.
- **Outcome.** The sample feed contained distinct alternatives and excluded all three recently watched videos. The [regression test](server/tests/api.test.js) checks both conditions.
