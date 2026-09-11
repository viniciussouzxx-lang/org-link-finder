// Auth helper: fetch with automatic token renewal on 401/403
const TOKEN_KEY = "avp_auth_token";
const EMAIL_KEY = "avp_auth_email";

async function refreshToken(): Promise<string | null> {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/refresh-token`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      return data.token as string;
    }
    return null;
  } catch {
    return null;
  }
}

// Tokens are valid for 30 days server-side. Renew proactively once they pass
// 7 days so requests never hit a 401 first.
const RENEW_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

function tokenAgeMs(token: string | null): number | null {
  if (!token) return null;
  try {
    const decoded = JSON.parse(atob(token));
    if (!decoded?.timestamp) return null;
    return Date.now() - Number(decoded.timestamp);
  } catch {
    return null;
  }
}

export async function fetchWithAuth(url: string, init: RequestInit = {}): Promise<Response> {
  const buildHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    ...(init.headers as Record<string, string> | undefined),
    Authorization: `Bearer ${token ?? ""}`,
  });

  let token = localStorage.getItem(TOKEN_KEY);

  const age = tokenAgeMs(token);
  if (age !== null && age > RENEW_AFTER_MS) {
    const renewed = await refreshToken();
    if (renewed) token = renewed;
  }

  let res = await fetch(url, { ...init, headers: buildHeaders(token) });

  if (res.status === 401 || res.status === 403) {
    const newToken = await refreshToken();
    if (newToken) {
      res = await fetch(url, { ...init, headers: buildHeaders(newToken) });
    }
  }
  return res;
}

export function clearAuthAndRedirect() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
  setTimeout(() => {
    window.location.href = "/login";
  }, 1200);
}
