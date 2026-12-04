import type { StoreUser } from "@/store/auth-slice";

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

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  accessToken?: string | null,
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

export async function refreshSession() {
  const { accessToken } = await apiRequest<{ accessToken: string }>(
    "/auth/refresh",
    { method: "POST" },
  );
  const { user } = await apiRequest<{ user: StoreUser }>(
    "/users/me",
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  return { accessToken, user };
}

export function googleSignInUrl() {
  return `${apiBase}/auth/google`;
}
