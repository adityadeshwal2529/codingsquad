import { Routes, Route, Navigate, Link } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ProfileSetup from "./pages/ProfileSetup.jsx";
import TeamSetup from "./pages/TeamSetup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import OnboardingRoute from "./components/OnboardingRoute.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import Contests from "./pages/Contests";
import Potd from "./pages/Potd.jsx" 
import Doubts from "./pages/Doubts.jsx";
import Meetings from "./pages/Meetings";
import Leaderboard from './pages/Leaderboard';
import MySpace from './pages/MySpace';
import Settings from './pages/Settings';
import JoinInvite from "./pages/JoinInvite";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import PendingInviteRedirect from "./components/PendingInviteRedirect";

// Standalone placeholder (Terms, Privacy)
function Placeholder({ title }) {
  return (
    <div className="mx-auto max-w-xl p-10">
      <h1 className="font-display mb-4 text-2xl">{title}</h1>
      <p className="mb-6 text-slate-600 dark:text-slate-400">
        This page will be written later.
      </p>
      <Link to="/login" className="text-indigo-700 underline">
        Back to login
      </Link>
    </div>
  );
}

// Placeholder inside the app layout (replaced page by page)
function ComingSoon({ title }) {
  return (
    <div className="pt-6">
      <h1 className="font-display text-3xl leading-tight">{title}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Coming soon.</p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      {/* Invite link: remember the code, then show login */}
      <Route path="/join/:code" element={<JoinInvite />} />
<Route path="/terms" element={<Terms />} />
<Route path="/privacy" element={<Privacy />} />

      {/* Setup steps after sign up or first login */}
      <Route element={<OnboardingRoute />}>
        <Route path="/onboarding/profile" element={<ProfileSetup />} />
        <Route path="/onboarding/team" element={<TeamSetup />} />
      </Route>

      {/* Logged-in area: every page here gets the navbar from AppLayout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/contests" element={<Contests />} />
          <Route path="/potd" element={<Potd />} />
          <Route path="/doubts" element={<Doubts />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/my-space" element={<MySpace />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}