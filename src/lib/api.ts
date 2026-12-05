import {
  setAnonymous,
  setSession,
  type StoreUser,
} from "../store/auth-slice";
import { store } from "../store";

const apiBase =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:5000/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type RefreshedSession = {
  accessToken: string;
  user: StoreUser;
};

export type ExchangedGoogleSession = RefreshedSession & {
  next?: string;
};

let refreshInFlight: Promise<RefreshedSession> | null = null;
const exchangeInFlight = new Map<string, Promise<ExchangedGoogleSession>>();

export function sanitizeNextPath(next?: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}

function isTokenExpiringSoon(token: string, bufferMs = 30_000): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    if (typeof payload.exp !== "number") return true;
    return payload.exp * 1000 - Date.now() <= bufferMs;
  } catch {
    return true;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  accessToken?: string | null,
  retryUnauthorized = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch (error) {
    throw new Error(
      `Could not connect to the store API at ${apiBase}.`,
      { cause: error },
    );
  }

  if (response.status === 401 && accessToken && retryUnauthorized) {
    try {
      const session = await refreshSession();
      store.dispatch(setSession(session));
      return await request<T>(path, init, session.accessToken, false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        store.dispatch(setAnonymous());
      }
      throw error;
    }
  }

  const contentType = response.headers.get("content-type");
  const payload = contentType?.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : `The request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  accessToken?: string | null,
) {
  return request<T>(path, init, accessToken);
}

export function refreshSession(): Promise<RefreshedSession> {
  refreshInFlight ??= (async () => {
    const { accessToken } = await request<{ accessToken: string }>(
      "/auth/refresh",
      { method: "POST" },
      undefined,
      false,
    );
    const { user } = await request<{ user: StoreUser }>(
      "/users/me",
      {},
      accessToken,
      false,
    );
    return { accessToken, user };
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

export function exchangeGoogleCode(code: string): Promise<ExchangedGoogleSession> {
  const existing = exchangeInFlight.get(code);
  if (existing) return existing;

  const pending = request<ExchangedGoogleSession>(
    "/auth/google/exchange",
    {
      method: "POST",
      body: JSON.stringify({ code }),
    },
    undefined,
    false,
  ).then(
    (result) => {
      setTimeout(() => exchangeInFlight.delete(code), 5000);
      return result;
    },
    (error) => {
      exchangeInFlight.delete(code);
      throw error;
    },
  );

  exchangeInFlight.set(code, pending);
  return pending;
}

export async function getFreshAccessToken(
  currentToken: string | null,
): Promise<string | null> {
  if (currentToken && !isTokenExpiringSoon(currentToken)) {
    return currentToken;
  }

  try {
    const session = await refreshSession();
    store.dispatch(setSession(session));
    return session.accessToken;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      store.dispatch(setAnonymous());
      return null;
    }
    throw error;
  }
}

export function googleSignInUrl(next?: string | null) {
  const safeNext = sanitizeNextPath(next);
  if (safeNext === "/") return `${apiBase}/auth/google`;
  return `${apiBase}/auth/google?next=${encodeURIComponent(safeNext)}`;
}
