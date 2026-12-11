// The id of the logged-in user, for components that compare it with member ids.
// It is a live binding: pages that import CURRENT_USER_ID always see the latest value.
function fromStorage() {
  try {
    return JSON.parse(localStorage.getItem("mockUser"))?.id || "";
  } catch {
    return "";
  }
}

export let CURRENT_USER_ID = fromStorage();

export function setCurrentUserId(id) {
  CURRENT_USER_ID = id || "";
}
