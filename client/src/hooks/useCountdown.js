import { useEffect, useState } from "react";
import { getTimeLeft } from "../utils/meetingUtils";

// Ticks every second and returns { done, days, hours, minutes, seconds } or null.
export default function useCountdown(targetIso) {
  const [left, setLeft] = useState(() =>
    targetIso ? getTimeLeft(targetIso) : null
  );

  useEffect(() => {
    if (!targetIso) {
      setLeft(null);
      return undefined;
    }
    setLeft(getTimeLeft(targetIso));
    const id = setInterval(() => setLeft(getTimeLeft(targetIso)), 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return left;
}