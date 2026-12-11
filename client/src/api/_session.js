// Mock "session": reads the logged-in user saved by api/auth.js
export function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("mockUser"));
  } catch {
    return null;
  }
}

export const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));