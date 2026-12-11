import { useCallback, useState } from "react";
import { joinTeamWithCode } from "../api/inviteApi";

// status: "idle" | "joining" | "success" | "error"
export default function useJoinTeam() {
  const [status, setStatus] = useState("idle");
  const [team, setTeam] = useState(null);
  const [error, setError] = useState(null); // { code, message }

  const join = useCallback(async (code) => {
    setStatus("joining");
    setError(null);
    try {
      const data = await joinTeamWithCode(code);
      setTeam(data.team);
      setStatus("success");
    } catch (err) {
      setError({
        code: err.code || "UNKNOWN",
        message: err.message || "Something went wrong while joining.",
      });
      setStatus("error");
    }
  }, []);

  return { status, team, error, join };
}