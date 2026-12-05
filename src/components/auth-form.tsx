"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { ApiError, apiRequest, googleSignInUrl, sanitizeNextPath } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setSession,
  startRouteTransition,
  type StoreUser,
} from "@/store/auth-slice";

const authErrorMessages: Record<string, string> = {
  google_auth_failed:
    "Google sign-in could not be completed. Please try again.",
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const authStatus = useAppSelector((state) => state.auth.status);
  const authUser = useAppSelector((state) => state.auth.user);
  const next = searchParams.get("next");
  const destination = sanitizeNextPath(next);
  const errorParam = searchParams.get("error");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dismissedUrlError, setDismissedUrlError] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authStatus === "authenticated" && authUser && !submitting) {
      router.replace(destination);
    }
  }, [authStatus, authUser, destination, router, submitting]);

  const urlErrorMessage =
    !dismissedUrlError && errorParam
      ? authErrorMessages[errorParam] ??
        "Sign-in could not be completed. Please try again."
      : "";
  const displayedError = error || urlErrorMessage;
  const passwordRequirements = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One number", met: /\d/.test(password) },
    { label: "One special character", met: /[^A-Za-z0-9\s]/.test(password) },
  ];
  const passwordStrength = passwordRequirements.filter(
    (requirement) => requirement.met,
  ).length;
  const passwordStrengthLabel =
    password.length === 0
      ? "Not entered"
      : ["Very weak", "Weak", "Fair", "Good", "Strong"][passwordStrength];
  const passwordStrengthColor =
    passwordStrength === 1
      ? "bg-[#b65b4e]"
      : passwordStrength === 2
        ? "bg-[#c18a3d]"
        : passwordStrength === 3
          ? "bg-[#82916a]"
          : "bg-[#405e47]";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDismissedUrlError(true);
    if (isRegister && passwordStrength < passwordRequirements.length) {
      setError(
        "Password must include at least 8 characters, one uppercase letter, one number, and one special character.",
      );
      return;
    }
    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);

    try {
      const result = await apiRequest<{
        accessToken: string;
        user: StoreUser;
      }>(`/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        body: JSON.stringify(
          isRegister ? { name, email, password } : { email, password },
        ),
      });

      if (!result.accessToken || !result.user) {
        throw new Error("The API did not return a signed-in user.");
      }

      dispatch(setSession(result));
      if (destination.split(/[?#]/, 1)[0] !== window.location.pathname) {
        dispatch(startRouteTransition());
      }
      router.replace(destination);
    } catch (requestError) {
      const message =
        requestError instanceof ApiError && requestError.status === 404
          ? "This authentication endpoint is unavailable right now. Please try again later."
          : requestError instanceof Error
            ? requestError.message
            : "Could not sign in. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-250px)] items-center gap-10 py-12 md:grid-cols-[1fr_0.85fr] md:gap-16 md:py-16">
      <div className="hidden min-h-[560px] flex-col justify-between bg-[#e6e5dc] p-10 md:flex lg:p-14">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#788675]">
            A SLOWER KIND OF SHOPPING
          </p>
          <h1 className="font-display mt-5 max-w-lg text-6xl leading-[0.98] tracking-[-0.06em] text-[#2f3d33]">
            Make room for the things you love.
          </h1>
        </div>
        <p className="max-w-sm text-sm leading-7 text-[#6d756b]">
          Your Forma account keeps your details close, your bag ready, and your
          order history in one thoughtful place.
        </p>
      </div>

      <div className="mx-auto w-full max-w-[410px] px-5 md:px-0">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          {isRegister ? "WELCOME TO FORMA" : "WELCOME BACK"}
        </p>
        <h2 className="font-display mt-3 text-4xl tracking-[-0.05em] text-[#2f3d33]">
          {isRegister ? "Create your account" : "Sign in to your account"}
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#777a71]">
          {isRegister
            ? "A few details, then you're on your way."
            : "Your bag and your orders are waiting for you."}
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-7 h-11 w-full rounded-sm border-[#d9dbd2] bg-transparent text-xs"
          onClick={() => {
            dispatch(startRouteTransition());
            window.location.assign(googleSignInUrl(destination));
          }}
        >
          <GoogleMark /> Continue with Google
        </Button>

        <div className="my-6 flex items-center gap-3 text-[10px] text-[#a0a197]">
          <span className="h-px flex-1 bg-[#e3e2da]" />
          OR WITH EMAIL
          <span className="h-px flex-1 bg-[#e3e2da]" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs text-[#555d54]">
                Your name
              </Label>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 rounded-sm border-[#d9dbd2] bg-white"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs text-[#555d54]">
              Email address
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 rounded-sm border-[#d9dbd2] bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs text-[#555d54]">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={8}
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                className="h-11 rounded-sm border-[#d9dbd2] bg-white pr-10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#777a71] hover:text-[#2f493e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#566b59]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {isRegister && (
              <div className="space-y-2" aria-live="polite">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#777a71]">Password strength</span>
                  <span className="font-medium text-[#405247]">
                    {passwordStrengthLabel}
                  </span>
                </div>
                <div
                  role="meter"
                  aria-label="Password strength"
                  aria-valuemin={0}
                  aria-valuemax={passwordRequirements.length}
                  aria-valuenow={passwordStrength}
                  aria-valuetext={passwordStrengthLabel}
                  className="flex gap-1"
                >
                  {passwordRequirements.map((requirement, index) => (
                    <span
                      key={requirement.label}
                      className={`h-1.5 flex-1 rounded-full ${
                        index < passwordStrength
                          ? passwordStrengthColor
                          : "bg-[#e2e1d9]"
                      }`}
                    />
                  ))}
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-[#777a71]">
                  {passwordRequirements.map((requirement) => (
                    <li
                      key={requirement.label}
                      className={
                        requirement.met ? "text-[#405e47]" : undefined
                      }
                    >
                      {requirement.met ? "Met: " : "Required: "}
                      {requirement.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {isRegister && (
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-xs text-[#555d54]">
                Confirm password
              </Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="h-11 rounded-sm border-[#d9dbd2] bg-white pr-10"
                />
                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirmed password"
                      : "Show confirmed password"
                  }
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#777a71] hover:text-[#2f493e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#566b59]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>
          )}

          {displayedError && (
            <p
              role="alert"
              className="rounded-sm border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs leading-5 text-[#9b5146]"
            >
              {displayedError}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="h-12 w-full rounded-sm bg-[#2f493e] text-xs hover:bg-[#24392f]"
          >
            {submitting ? (
              <>
                <LoaderCircle className="animate-spin" size={15} />
                Please wait
              </>
            ) : (
              <>
                {isRegister ? "Create account" : "Sign in"}
                <ArrowRight size={15} />
              </>
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[#777a71]">
          {isRegister ? "Already have an account?" : "New to Forma?"}{" "}
          <Link
            href={
              destination !== "/"
                ? `${isRegister ? "/login" : "/register"}?next=${encodeURIComponent(destination)}`
                : isRegister
                  ? "/login"
                  : "/register"
            }
            className="font-medium text-[#405247] underline underline-offset-4"
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <p className="mt-5 text-center text-[10px] leading-5 text-[#96998f]">
          By continuing, you agree to our terms and privacy policy.
        </p>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 48 48">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.8Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.6 27.8a12 12 0 0 1 0-7.6V15H5.8a20 20 0 0 0 0 18l6.8-5.2Z"
      />
      <path
        fill="#EA4335"
        d="M24 11.8c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.8 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"
      />
    </svg>
  );
}
