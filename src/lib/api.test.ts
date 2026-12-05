import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setAnonymous, setSession } from "../store/auth-slice";

const { dispatchMock } = vi.hoisted(() => ({
  dispatchMock: vi.fn(),
}));

vi.mock("../store", () => ({
  store: { dispatch: dispatchMock },
}));

import {
  apiRequest,
  exchangeGoogleCode,
  getFreshAccessToken,
  googleSignInUrl,
  refreshSession,
} from "./api";

function makeJwtWithExp(expSeconds: number): string {
  const encode = (obj: object) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    userId: "user-1",
    exp: expSeconds,
  })}.sig`;
}

describe("api auth helpers", () => {
  const sampleUser = {
    id: "user-1",
    email: "customer@example.com",
    name: "Customer",
    avatar: null,
    provider: "local",
    role: "CUSTOMER" as const,
  };

  beforeEach(() => {
    dispatchMock.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("refreshes an expired access token and retries the request", async () => {
    const authorizationHeaders: string[] = [];
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const path = new URL(String(input)).pathname;
        authorizationHeaders.push(
          new Headers(init?.headers).get("Authorization") ?? "",
        );

        if (path === "/api/orders" && authorizationHeaders.length === 1) {
          return new Response(
            JSON.stringify({ error: "Invalid or expired token" }),
            {
              status: 401,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
        if (path === "/api/auth/refresh") {
          return new Response(JSON.stringify({ accessToken: "fresh-token" }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (path === "/api/users/me") {
          return new Response(JSON.stringify({ user: sampleUser }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (path === "/api/orders") {
          return new Response(JSON.stringify({ order: { id: "order-1" } }), {
            status: 201,
            headers: { "Content-Type": "application/json" },
          });
        }

        throw new Error(`Unexpected request: ${path}`);
      },
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      apiRequest(
        "/orders",
        { method: "POST", body: JSON.stringify({}) },
        "expired-token",
      ),
    ).resolves.toEqual({ order: { id: "order-1" } });

    expect(authorizationHeaders).toEqual([
      "Bearer expired-token",
      "",
      "Bearer fresh-token",
      "Bearer fresh-token",
    ]);
    expect(dispatchMock).toHaveBeenCalledWith(
      setSession({ accessToken: "fresh-token", user: sampleUser }),
    );
  });

  it("deduplicates concurrent refreshSession calls", async () => {
    let refreshCount = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname;
      if (path === "/api/auth/refresh") {
        refreshCount += 1;
        return new Response(JSON.stringify({ accessToken: "deduped-token" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (path === "/api/users/me") {
        return new Response(JSON.stringify({ user: sampleUser }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected request: ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const [a, b] = await Promise.all([refreshSession(), refreshSession()]);
    expect(a).toEqual({ accessToken: "deduped-token", user: sampleUser });
    expect(b).toEqual({ accessToken: "deduped-token", user: sampleUser });
    expect(refreshCount).toBe(1);
  });

  it("deduplicates concurrent exchangeGoogleCode calls for the same code", async () => {
    let exchangeCount = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname;
      if (path === "/api/auth/google/exchange") {
        exchangeCount += 1;
        return new Response(
          JSON.stringify({
            accessToken: "google-token",
            user: sampleUser,
            next: "/checkout",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      throw new Error(`Unexpected request: ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const [first, second] = await Promise.all([
      exchangeGoogleCode("one-time-code-1"),
      exchangeGoogleCode("one-time-code-1"),
    ]);

    expect(first).toEqual({
      accessToken: "google-token",
      user: sampleUser,
      next: "/checkout",
    });
    expect(second).toEqual(first);
    expect(exchangeCount).toBe(1);
  });

  it("reuses a valid token in getFreshAccessToken and refreshes expired ones", async () => {
    const validJwt = makeJwtWithExp(Math.floor(Date.now() / 1000) + 300);
    const expiredJwt = makeJwtWithExp(Math.floor(Date.now() / 1000) - 60);

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname;
      if (path === "/api/auth/refresh") {
        return new Response(JSON.stringify({ accessToken: "new-token" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (path === "/api/users/me") {
        return new Response(JSON.stringify({ user: sampleUser }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected request: ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(getFreshAccessToken(validJwt)).resolves.toBe(validJwt);
    expect(fetchMock).not.toHaveBeenCalled();

    await expect(getFreshAccessToken(expiredJwt)).resolves.toBe("new-token");
    expect(dispatchMock).toHaveBeenCalledWith(
      setSession({ accessToken: "new-token", user: sampleUser }),
    );
  });

  it("clears session when getFreshAccessToken receives 401 on refresh", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ error: "Invalid refresh token" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(getFreshAccessToken(null)).resolves.toBeNull();
    expect(dispatchMock).toHaveBeenCalledWith(setAnonymous());
  });

  it("builds safe Google sign-in URLs with next parameter", () => {
    expect(googleSignInUrl()).toBe("http://localhost:5000/api/auth/google");
    expect(googleSignInUrl("/checkout")).toBe(
      "http://localhost:5000/api/auth/google?next=%2Fcheckout",
    );
    expect(googleSignInUrl("//evil.example.com")).toBe(
      "http://localhost:5000/api/auth/google",
    );
    expect(googleSignInUrl("https://evil.example.com")).toBe(
      "http://localhost:5000/api/auth/google",
    );
  });
});
