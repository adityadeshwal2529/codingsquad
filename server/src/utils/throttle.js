import { sleep } from "./http.js";

// Per-platform rate limiting: runs tasks one at a time with a minimum gap between them
export function createThrottle(minGapMs) {
  let chain = Promise.resolve();
  return (task) => {
    const result = chain.then(() => task());
    chain = result.catch(() => {}).then(() => sleep(minGapMs));
    return result;
  };
}
