export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, { method = "GET", headers = {}, body, timeoutMs = 15000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method, headers, body, signal: ctrl.signal });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status} from ${new URL(url).host}`);
      err.status = res.status;
      // 4xx (except 429) won't fix itself on retry
      err.noRetry = res.status >= 400 && res.status < 500 && res.status !== 429;
      throw err;
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export const fetchJson = async (url, opts) => (await request(url, opts)).json();
export const fetchText = async (url, opts) => (await request(url, opts)).text();

// Retries with exponential backoff
export async function withRetry(fn, { retries = 2, baseMs = 700 } = {}) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i >= retries || err.noRetry) throw err;
      await sleep(baseMs * 2 ** i);
    }
  }
}
