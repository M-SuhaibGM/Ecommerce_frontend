"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { ApiError, refreshSession } from "@/lib/api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { setAnonymous, setAuthError, setSession } from "@/store/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function AuthGuard({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: "ADMIN";
}) {
  const dispatch = useAppDispatch();
  const { status, user, error } = useAppSelector((state) => state.auth);
  const [retrying, setRetrying] = useState(false);
  const pathname = usePathname();
  const signInHref = `/login?next=${encodeURIComponent(pathname || "/")}`;

  async function retrySession() {
    if (retrying) return;
    setRetrying(true);
    try {
      const session = await refreshSession();
      dispatch(setSession(session));
    } catch (retryError: unknown) {
      if (retryError instanceof ApiError && retryError.status === 401) {
        dispatch(setAnonymous());
      } else {
        dispatch(
          setAuthError(
            retryError instanceof Error
              ? retryError.message
              : "Could not restore your session.",
          ),
        );
      }
    } finally {
      setRetrying(false);
    }
  }

  if (status === "idle" || status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Checking your account"
        className="page-wrap flex min-h-[45vh] flex-col items-center justify-center gap-4"
      >
        <Skeleton className="size-12 rounded-full bg-[#e6e9df]" />
        <Skeleton className="h-4 w-44 bg-[#e6e9df]" />
        <Skeleton className="h-3 w-64 max-w-full bg-[#e6e9df]" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="page-wrap my-20 max-w-xl rounded-md border border-[#e4e3dc] bg-white p-8 text-center">
        <p className="font-display text-2xl">We couldn&apos;t reach your account</p>
        <p className="mt-3 text-sm leading-6 text-[#777a71]">{error}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            disabled={retrying}
            onClick={() => void retrySession()}
            className="h-11 rounded-sm px-6"
          >
            {retrying ? (
              <>
                <LoaderCircle className="animate-spin" size={15} />
                Checking account
              </>
            ) : (
              "Try again"
            )}
          </Button>
          <Link
            href={signInHref}
            className={buttonVariants({
              variant: "outline",
              className: "h-11 rounded-sm px-6",
            })}
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (status !== "authenticated" || !user) {
    return (
      <div className="page-wrap my-20 max-w-xl rounded-md border border-[#e4e3dc] bg-white p-8 text-center">
        <ShieldCheck className="mx-auto text-[#627a68]" size={28} />
        <h1 className="mt-5 font-display text-3xl">Sign in to continue</h1>
        <p className="mt-3 text-sm leading-6 text-[#777a71]">
          Sign in to view this protected page. We&apos;ll bring you back here
          afterward.
        </p>
        <Link
          href={signInHref}
          className={buttonVariants({
            className: "mt-6 h-11 rounded-sm px-6",
          })}
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (role && user.role !== role) {
    return (
      <div className="page-wrap my-20 max-w-xl rounded-md border border-[#e4e3dc] bg-white p-8 text-center">
        <h1 className="font-display text-3xl">You don&apos;t have access</h1>
        <p className="mt-3 text-sm text-[#777a71]">
          This area is available to store administrators only.
        </p>
        <Link
          href="/"
          className={buttonVariants({
            variant: "outline",
            className: "mt-6 h-11 rounded-sm px-6",
          })}
        >
          Back to the store
        </Link>
      </div>
    );
  }

  return children;
}
