"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import {
  apiRequest,
  exchangeGoogleCode,
  sanitizeNextPath,
} from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { useAppDispatch } from "@/store/hooks";
import {
  finishRouteTransition,
  setAnonymous,
  setSession,
  startRouteTransition,
  type StoreUser,
} from "@/store/auth-slice";

function CallbackContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const token = searchParams.get("token");
  const authErrorParam = searchParams.get("error");
  const nextParam = searchParams.get("next");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [error, setError] = useState("");

  useEffect(() => {
    if (authErrorParam || (!code && !token)) {
      dispatch(setAnonymous());
      dispatch(finishRouteTransition());
      return;
    }

    let active = true;
    dispatch(startRouteTransition());

    const authenticate = code
      ? exchangeGoogleCode(code)
      : apiRequest<{ user: StoreUser }>("/users/me", {}, token!).then(
          ({ user }) => ({
            accessToken: token!,
            user,
            next: nextParam ?? "/",
          }),
        );

    authenticate
      .then(({ accessToken, user, next }) => {
        if (!active) return;
        const destination = sanitizeNextPath(next ?? nextParam);
        dispatch(setSession({ accessToken, user }));
        dispatch(startRouteTransition());
        router.replace(destination);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        dispatch(setAnonymous());
        dispatch(finishRouteTransition());
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not complete Google sign-in.",
        );
      });

    return () => {
      active = false;
    };
  }, [authErrorParam, code, dispatch, nextParam, router, token]);

  const message =
    error ||
    (authErrorParam
      ? "Google sign-in could not be completed. Please try again."
      : !code && !token
        ? "The sign-in link was incomplete or expired."
        : "");

  return (
    <div className="page-wrap flex min-h-[52vh] flex-col items-center justify-center py-16 text-center">
      {message ? (
        <>
          <h1 className="font-display text-3xl text-[#2f3d33]">
            Sign-in needs another try
          </h1>
          <p role="alert" className="mt-3 max-w-md text-sm text-[#9b5146]">
            {message}
          </p>
          <Link
            href="/login"
            className={buttonVariants({ className: "mt-6 rounded-sm px-6" })}
          >
            Back to sign in
          </Link>
        </>
      ) : (
        <>
          <LoaderCircle className="animate-spin text-[#718773]" size={28} />
          <h1 className="font-display mt-5 text-3xl text-[#2f3d33]">
            Finishing your sign-in
          </h1>
          <p className="mt-2 text-sm text-[#777a71]">
            Just a moment while we get your Forma account ready.
          </p>
        </>
      )}
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense>
      <CallbackContent />
    </Suspense>
  );
}
