import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute() {
  const { user, profile, team, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;



  // Logged in but setup not finished: send them to the missing step
  if (!profile) return <Navigate to="/onboarding/profile" replace />;
  if (!team) return <Navigate to="/onboarding/team" replace />;
  return <Outlet />;
}