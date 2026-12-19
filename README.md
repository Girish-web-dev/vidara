# Vidara

**Personalized video discovery built with the MERN stack.** Vidara helps people find videos around interests they choose themselves, then adapts recommendations using watch, like, and save activity.

## Features

- Account registration and login with JWT authentication and hashed passwords.
- User-created interests: add, edit, or remove up to 10 topics, including free-form topics such as `anime`.
- Search, trending, category, detail, and related-video discovery through the YouTube Data API v3.
- Personalized recommendations ranked from chosen interests and viewing activity.
- Watch history, likes, and saved videos.
- Responsive interface, dark/light themes, loading states, empty states, and clear API errors.
- YouTube API key rotation for configured keys, plus a deterministic mock catalog for local development.

## Demo walkthrough

Follow the short [Vidara demo walkthrough](docs/DEMO.md) to demonstrate registration, custom interests, discovery, and saved history.

## Technology

- **Frontend:** React 18, Vite, React Router, Axios, Tailwind CSS.
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs.
- **Database:** MongoDB.
- **Video source:** YouTube Data API v3, with a local mock option.
- **Quality and security:** ESLint, Node test runner, Supertest, Helmet, rate limiting, input sanitization.

## Architecture

```mermaid
flowchart LR
  Browser[React and Vite client] -->|JSON REST API| Express[Express API]
  Express --> Auth[JWT authentication and validation]
  Express --> Services[Video and recommendation services]
  Auth --> Mongo[(MongoDB)]
  Services --> Mongo
  Services --> YouTube[YouTube Data API v3]
  Services --> Mock[Deterministic mock catalog]
```

The client calls the Express API. The server owns authentication, profile preferences, video interactions, recommendation ranking, and YouTube requests. MongoDB stores users and normalized interaction events. YouTube keys stay on the server.

## Requirements

- Node.js 20 or later and npm.
- MongoDB Atlas or another reachable MongoDB instance, **or** the bundled `mongodb-memory-server` development option.
- A YouTube Data API v3 key for live catalog results. Mock mode works without one.

## Install and configure

From the project root:

```bash
npm install
```

Copy the example environment files:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

On macOS or Linux, use `cp` instead of `Copy-Item`.

For the simplest local setup, edit `server/.env` and set:

```dotenv
USE_LOCAL_MONGODB=true
USE_MOCK_YOUTUBE=true
JWT_SECRET=replace_with_a_long_random_secret
```

The local MongoDB development server persists data under `.data/mongodb`. The first run may download a MongoDB binary. To use a hosted database, set `USE_LOCAL_MONGODB=false` and provide `MONGO_URI` instead.

To use live YouTube results, set `USE_MOCK_YOUTUBE=false` and provide either `YOUTUBE_API_KEY` or a comma-separated `YOUTUBE_API_KEYS` list in `server/.env`. When several distinct keys are configured, Vidara rotates them round-robin and retries eligible quota, rate-limit, and key-configuration failures. Keep all keys in `server/.env`; never place them in the client environment or commit them.

`client/.env` can keep the example value:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Run

```bash
npm run dev
```

- Web app: <http://localhost:5173>
- API health check: <http://localhost:5000/api/health>

Stop both development servers with `Ctrl+C`. If port 5000 or 5173 is already in use, stop the previous Vidara process or run `npm run dev:fresh` in PowerShell to free the development ports before restarting.

## API overview

All API responses use `{ "success": true, "data": ... }` on success and `{ "success": false, "message": "..." }` on errors.

| Area | Endpoints |
| --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Videos | `GET /api/videos/trending`, `GET /api/videos/search?q=...`, `GET /api/videos/category/:category`, `GET /api/videos/:videoId`, `GET /api/videos/:videoId/related` |
| Likes | `GET /api/videos/:videoId/like`, `POST /api/videos/:videoId/like`, `DELETE /api/videos/:videoId/like` |
| Recommendations | `GET /api/recommendations` |
| History | `GET /api/history`, `POST /api/history`, `DELETE /api/history/:videoId`, `DELETE /api/history` |
| Saved videos | `GET /api/saved`, `POST /api/saved/:videoId`, `DELETE /api/saved/:videoId` |
| Profile | `GET /api/users/profile`, `PUT /api/users/profile` |

## Recommendation approach

Users choose up to 10 interests, which are free-form topics rather than a fixed category list. Vidara searches using those topics, then combines preference relevance with watch, completion, like, save, recency, and popularity signals. Results are deduplicated and recently watched videos are filtered out where possible. New accounts use their selected topics and trending results as a cold-start feed.

## Data model

- `User`: credentials, profile preferences, and compact interaction summaries.
- `VideoInteraction`: normalized watch, like, save, and completion events, indexed for user, video, date, and category lookups.

## Validation and error handling

The API validates request data, protects private routes with JWT middleware, hashes passwords, sanitizes MongoDB query input, limits request rates, and returns consistent JSON errors. The client shows loading, empty, and error states instead of silently hiding failed requests.

## Checks

Run from the root:

```bash
npm test
npm run lint
npm run build
```

The backend API suite covers registration/login, duplicate registration, mock video discovery and search, interactions/history/saved videos, and custom preference limits and updates.

## Known limitations

- Live discovery depends on YouTube Data API availability and quota. Mock mode contains a small fixed catalog for development.
- Recommendations use explicit interests and interaction signals; they do not use a trained machine-learning model.
- The local MongoDB option requires downloading a MongoDB binary on first use. Hosted MongoDB requires a valid network connection and URI.
- There is no OAuth provider login or playlist-sharing workflow.

## AI development experience

CodeZero was installed and signed in for this workspace. Its local Functions view indexed 74 project files and exposed the backend structure. These are the specific CodeZero activities completed and independently checked:

1. **Project structure:** used the Functions view to identify the client, server, and utility areas and nine Express/Fastify feature groups. Checked the result against the repository tree and the route/controller folders.
2. **API flow:** used the server trace to follow requests through `server/app.js`, the error handler, route modules, controllers, services, models, and database setup. Checked those paths against the Express registrations and the API suite.
3. **Persistence and preferences:** used the indexed file map to locate the user model, interaction model, database connection, and preference utility. Checked the 10-interest validation and update behavior in the implementation and API tests.

The AI chat portion was also attempted with the installed local Codex CLI, but CodeZero stopped before processing the review because its Windows sandbox could not enforce deny-read restrictions for an unelevated process. No AI-generated code or chat review findings are claimed. The CodeZero organization Graph view showed 0 nodes even though the local repository view reported 74 indexed files, so cross-repository graph results were not verified. If the assessment requires model-generated CodeZero output, connect a supported provider and complete those activities before submission.

## License

No license has been selected yet. Add a license before accepting outside contributions or redistributing the project.
