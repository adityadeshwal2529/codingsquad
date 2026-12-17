# Coding Squad

A desktop-first web app for small teams of friends preparing for coding interviews. Link your coding profiles, track each other's progress, discuss weekly contests, solve the daily problem together and help each other with doubts.

**Live:** https://codingsquad.vercel.app

![Team dashboard](client/public/screens/team-dashboard.png)

## Features

### Accounts and teams
- Google sign-in with a first-time profile setup (name, photo, year, branch, LeetCode username, LinkedIn, and optional Codeforces, CodeChef and GitHub)
- Teams with an 8-character invite code and a `/join/CODE` invite link
- Admin controls to regenerate the invite code and remove members

### Dashboard
- Summary cards for today's POTD, contests, next meeting and team streak
- Member cards with profile links, solved split, rating and streak
- Rating comparison chart, topic strength and activity heatmap
- Activity feed, top-3 leaderboard preview and open doubts

### Contests
- LeetCode weekly and biweekly contests with a calendar and RSVP
- Your last contest summary
- Question-wise team post-mortems and a member comparison table

### POTD
- LeetCode problem of the day with spoiler protection enforced on the server
- Optional approach to share with the team, plus a private note
- Personal and team streaks, previous POTDs

### Doubts
- Ask the whole team or a specific member
- Topic and difficulty tags, filters and linked doubts
- Top solvers board

### Leaderboard
- Three rankings: Contest, Questions solved and Doubts
- Graphs, filters and a member comparison section

### Meetings
- Team meetings and mock interviews with Google Calendar and Google Meet links
- `.ics` export, team notes and a monthly summary

### More
- My Space: revision list, personal notes and meeting notes
- Settings for profile, notifications, privacy, connected accounts, team and account
- Email reminders for contests, POTD and meetings (needs SMTP)
- Scheduled jobs for data refresh, contest sync and weekly scoring
- Light and dark theme, loading skeletons and empty states

## Screenshots

| Dashboard | Contests |
| --- | --- |
| ![Dashboard](client/public/screens/dashboard.png) | ![Contests](client/public/screens/contests.png) |

| POTD | Leaderboard |
| --- | --- |
| ![POTD](client/public/screens/potd.png) | ![Leaderboard](client/public/screens/leaderboard.png) |

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS v4, React Router, Recharts |
| Backend | Node.js, Express, Zod, Helmet, express-rate-limit |
| Database | MongoDB with Mongoose |
| Auth | Google OAuth, JWT in HTTP-only cookies |
| Jobs and email | node-cron, Nodemailer |
| Platform data | LeetCode (unofficial GraphQL, cached), Codeforces API, GitHub API |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas |

## Project Structure

```
codingsquad/
  client/
    src/
      api/          API calls
      components/   UI components by feature
      context/      Auth context
      hooks/        Data hooks
      pages/        Route pages
      utils/        Helpers
  server/
    src/
      config/       Env validation, database, constants
      controllers/  Request handlers
      jobs/         Scheduled jobs
      middleware/   Auth, validation, rate limits, errors
      models/       Mongoose models
      routes/       REST routes under /api
      services/     Business logic and platform fetchers
      utils/        IST dates, realtime and helpers
    tests/          Invite code, leave math and scoring tests
```

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- MongoDB (Atlas free cluster or local)
- A Google Cloud project with an OAuth client ID and secret, and the Google Calendar API enabled

### 1. Clone

```
git clone https://github.com/adityadeshwal2529/codingsquad.git
cd codingsquad
```

### 2. Google OAuth setup

In the Google Cloud Console, add these to your OAuth client:

- Authorized JavaScript origin: `http://localhost:5173`
- Authorized redirect URI: `http://localhost:5000/api/meetings/google/callback`

### 3. Backend

```
cd server
npm install
```

Create `server/.env`:

```
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_random_secret_of_at_least_32_characters
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Optional: email (without these, emails are only logged)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=

# Optional: GitHub API token
GITHUB_TOKEN=
```

```
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 4. Frontend

In a second terminal:

```
cd client
npm install
```

Create `client/.env`:

```
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

```
npm run dev
```

The app runs at `http://localhost:5173`. In development, Vite proxies `/api` to the backend. In production, set `VITE_API_ORIGIN` to the backend URL.

### 5. Tests and linting

```
cd server
node --test
npm run lint
```

```
cd client
npm run lint
```

## Background Jobs

| Job | Schedule (IST unless noted) |
| --- | --- |
| Platform data refresh | Every 4 hours |
| Contest calendar sync | Every 6 hours |
| New POTD | 00:05 UTC daily |
| POTD reminder | 8 PM daily |
| Weekly close | Monday 00:01 |

## Notes

- All weekly boundaries use IST.
- LeetCode has no official public API, so its data is fetched through a service layer and cached.
- On Render's free tier the server sleeps when idle, so the first request can be slow and scheduled jobs may be missed.
- The Google Calendar permission shows an "unverified app" warning because the app has not gone through Google verification.
- Never commit `.env` files.

## Roadmap

- Email sign-up with OTP verification
- Connect the notification bell to the backend
- Live updates in the frontend using Socket.io

## Author

Aditya Deshwal