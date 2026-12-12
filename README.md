# Coding Squad

A desktop-first web app for small teams of friends preparing for coding interviews. Everyone links their coding profiles, and the team tracks progress, takes part in weekly LeetCode contests, solves the daily problem together and helps each other with doubts.

## Features

- **Google login** with a first-time profile setup (name, photo, year, branch, LeetCode username, LinkedIn, and optional Codeforces, CodeChef and GitHub)
- **Teams** with an 8-character invite code and a `/join/CODE` invite link; the admin can regenerate the code and remove members
- **Dashboard** with summary cards, member cards (solved split, rating, streak), rating comparison chart, topic strength, activity heatmap, activity feed, top-3 preview and open doubts
- **Contests** for LeetCode weekly and biweekly contests: calendar, RSVP, your last contest, team post-mortems and a comparison table
- **POTD** (LeetCode) with spoiler protection enforced on the server: mark solved, write your approach, then see the team's approaches
- **Doubts** with tags, filters, "ask a specific person", linked doubts and a top solvers board
- **Leaderboard** with three views (Contest, Questions solved, Doubts), graphs and a member comparison section
- **Meetings** and mock interviews with Google Calendar and Google Meet links, `.ics` export and team notes
- **My Space** with a revision list, personal notes and meeting notes
- **Settings** for profile, notifications, privacy, connected accounts, team and account
- **Notifications** by email and in-app, with background jobs for platform data refresh and the weekly summary
- Light and dark theme, loading skeletons and empty states on every page

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, React Router, Recharts
- **Backend:** Node.js, Express, MongoDB with Mongoose, JWT in HTTP-only cookies, Google Auth Library, node-cron
- **Platform data:** LeetCode (unofficial GraphQL, cached), Codeforces API, GitHub API

## Project Structure

```
codingsquad/
  client/   React + Vite frontend
  server/   Express + MongoDB backend
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A MongoDB database (MongoDB Atlas free cluster or a local MongoDB)
- A Google Cloud project with an OAuth client ID and secret

### 1. Clone the repository

```
git clone https://github.com/adityadeshwal2529/codingsquad.git
cd codingsquad
```

### 2. Backend

```
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Start the server:

```
npm run dev
```

The API runs at `http://localhost:5000` and the health check is at `http://localhost:5000/api/health`.

### 3. Frontend

Open a second terminal:

```
cd client
npm install
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the app:

```
npm run dev
```

The app runs at `http://localhost:5173`.

### 4. Tests and linting

```
cd server
npm test
```

```
cd client
npm run lint
```

## Notes

- All weekly boundaries use IST, and the week closes on Sunday night.
- LeetCode has no official public API, so its data is fetched through a service layer, cached in the database and refreshed by a background job.
- Never commit `.env` files. Keep all secrets in environment variables.

## Author

Aditya Deshwal