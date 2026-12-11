# Coding Squad 🚀

Desktop-first web application for small competitive programming and interview preparation teams (2 to 7 friends) to track progress across LeetCode, Codeforces, GitHub, and CodeChef, conduct post-contest meetings, and collaborate.

---

## 🌟 Feature Tour & Step Implementation Walkthrough

| Feature / Step | Built & Tested | Description |
| :--- | :---: | :--- |
| **1. Project Setup & Monorepo** | ✅ | Two-folder architecture (`client/` and `server/`), root concurrently script, environment configs, ESLint. |
| **2. Auth & JWT Sessions** | ✅ | Google OAuth 2.0 verification with fallback 1-Click Dev Switcher for immediate testing; HTTP-only cookie sessions; dark/light theme sync. |
| **3. Onboarding & Profiles** | ✅ | Profile setup with mandatory LeetCode handle, Codeforces, GitHub, and LinkedIn links; privacy visibility toggles. |
| **4. Team Management** | ✅ | Unambiguous 8-character invite code generation (`nanoid` without 0/O/1/I/l), invite link `/join/:code`, 7-member hard limit, admin controls. |
| **5. Platform Data Layer** | ✅ | GraphQL/REST integration for LeetCode, Codeforces, and GitHub with time-series snapshots, rate-limit protection, and manual cooldown refresh. |
| **6. Desktop Dashboard** | ✅ | Row 1 (4 stat cards), Row 2 (Member cards with ratings, easy/medium/hard split, streak, today's POTD status, leave badge), Row 3 (Rating comparison line chart & topic strength), Row 4 (Recent doubts & top-3 preview). |
| **7. Contests & RSVP** | ✅ | Consolidated calendar for upcoming LeetCode, Codeforces, and CodeChef contests with "Coming", "Maybe", "Skip" RSVP coordination. |
| **8. POTD Spoiler Protection** | ✅ | **Enforced strictly on the server**: (1) Mark solved (yes/no), (2) Write approach, (3) Unlock team solutions and syntax-highlighted code with 1-click copy. Unsolved problems auto-add to Revision List. |
| **9. Doubts & Helper Marketplace** | ✅ | Tagged doubt discussions (DP, Graphs, Trees, Arrays), answer acceptance, and **Doubt Marketplace** algorithm matching questions with the highest-ranked squad expert in that topic. |
| **10. Post-Mortems & Revision** | ✅ | Contest post-mortems ("What went well", "Where got stuck", "Practice plan") and personal revision list with completion toggles. |
| **11. Leaderboard & Goals** | ✅ | Weekly IST scoring (Sunday 23:59 cutoff), weighted by active days (so approved leave does not penalize members), tie-break logic, and personal weekly goal targets. |
| **12. Leave & Freeze System** | ✅ | Maximum 3 days/month quota, 48-hour deadline, **2/3 peer approval threshold**, written rejection reason, streak freeze, and admin team-wide pause. |
| **13. Meetings & Google Meets** | ✅ | Create Google Meet sessions right after contests or for mock interviews, .ics file export download, Google Calendar web links, and meeting notes/action items. |
| **14. Notifications & Badges** | ✅ | Real-time Socket.io alerts for POTD submissions, replies, and in-app notification dropdown. |
| **15. Penalty Wheel** | ✅ | Playful accountability: off by default until 100% of members consent, server-side random spin calculation (un-gameable by refreshing), canvas/SVG animated wheel physics, confetti, and Wooden Spoon history log. |
| **16. Seeder & Polish** | ✅ | Full mock squad "The Code Smiths" with 5 pre-configured members (Aadi, Priya, Rahul, Rohan, Sneha) and realistic history for instant testing. |

---

## 🛠️ Architecture & Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, Lucide React, Recharts, Socket.io-client, Canvas-Confetti.
- **Backend**: Node.js, Express, MongoDB with Mongoose, Socket.io, Node-Cron, JWT, Google Auth Library, ICS.
- **Development**: Concurrently, ESLint 9, Oxlint.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
- `server/.env`:
  ```env
  PORT=5000
  NODE_ENV=development
  CLIENT_URL=http://localhost:5173
  MONGODB_URI=mongodb://127.0.0.1:27017/coding-squad
  JWT_SECRET=dev_jwt_secret_coding_squad_xyz987654321
  GOOGLE_CLIENT_ID=placeholder_for_google_client_id
  GOOGLE_CLIENT_SECRET=placeholder_for_google_client_secret
  ```
- `client/.env`:
  ```env
  VITE_API_URL=http://localhost:5000/api
  VITE_GOOGLE_CLIENT_ID=placeholder_google_client_id
  ```

### 3. Seed Realistic Demo Data (Recommended)
Populate 5 squad members, LeetCode rating curves, today's POTD, upcoming contests, doubts, meetings, and leaderboard scores:
```bash
npm run seed
```

### 4. Run Development Servers
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- API Health Status: `http://localhost:5000/api/health`

### 5. Run Linting
```bash
npm run lint
```
