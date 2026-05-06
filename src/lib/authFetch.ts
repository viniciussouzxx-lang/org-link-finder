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

export async function fetchWithAuth(url: string, init: RequestInit = {}): Promise<Response> {
  const buildHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    ...(init.headers as Record<string, string> | undefined),
    Authorization: `Bearer ${token ?? ""}`,
  });

  let token = localStorage.getItem(TOKEN_KEY);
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
