import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth.js";
import { getProfile } from "../api/profile.js";
import { getMyTeam } from "../api/team.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  // Loads profile + team for the saved user, then updates all state together
  const finishLogin = async (u) => {
    if (!u) {
      setUser(null);
      setProfile(null);
      setTeam(null);
      return null;
    }
    const [p, t] = await Promise.all([getProfile(), getMyTeam()]);
    setUser(u);
    setProfile(p);
    setTeam(t);
    return u;
  };

  // On first load, check if someone is already logged in
  useEffect(() => {
    authApi
      .getMe()
      .then(finishLogin)
      .finally(() => setLoading(false));
  }, []);

  // method is "google" or "email"
  const login = async (method = "google", payload) => {
    const u =
      method === "email"
        ? await authApi.loginWithEmail(payload)
        : await authApi.loginWithGoogle();
    return finishLogin(u);
  };

  // Sign up step 1: send a 6-digit code to the email (no account yet)
  const requestSignupOtp = (payload) => authApi.requestSignupOtp(payload);

  // Sign up step 2: verify the code; the account is created and the user is logged in
  const verifySignupOtp = async (payload) =>
    finishLogin(await authApi.verifySignupOtp(payload));

  const logout = async () => {
    await authApi.logout();
    await finishLogin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        team,
        loading,
        login,
        requestSignupOtp,
        verifySignupOtp,
        logout,
        setProfile,
        setTeam,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);