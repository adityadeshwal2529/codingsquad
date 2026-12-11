import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Pages for logged-in (non-guest) users who may not have finished setup yet
export default function OnboardingRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.isGuest) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}