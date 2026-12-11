import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPendingInvite } from "../utils/pendingInvite";

// Render once inside the Router and AuthProvider.
// After login or signup, if an invite code was saved, send the user to
// /join/CODE, which performs the actual join.
export default function PendingInviteRedirect() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (loading || !user) return;
    if (pathname.startsWith("/join/")) return;
    const code = getPendingInvite();
    if (code) navigate(`/join/${code}`, { replace: true });
  }, [user, loading, pathname, navigate]);

  return null;
}