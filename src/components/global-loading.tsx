"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { finishRouteTransition } from "@/store/auth-slice";

export function GlobalLoading() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const { status, navigationPending } = useAppSelector((state) => state.auth);
  const isLoading =
    status === "idle" || status === "loading" || navigationPending;

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    dispatch(finishRouteTransition());
  }, [dispatch, pathname]);

  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        dispatch(finishRouteTransition());
      }
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [dispatch]);

  if (!isLoading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Forma"
      className="fixed inset-0 z-[100] flex min-h-dvh items-center justify-center bg-[#f7f6f2]"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex size-16 items-center justify-center rounded-full border border-[#dfe2d8] bg-[#fffefa]">
          <LoaderCircle
            aria-hidden="true"
            className="size-8 text-[#2f493e] motion-safe:animate-spin"
          />
          <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-[#b38a3e] motion-safe:animate-pulse" />
        </div>
        <p className="font-display mt-5 text-3xl tracking-[-0.06em] text-[#2f493e]">
          forma
        </p>
        <p className="mt-2 text-xs tracking-[0.12em] text-[#777a71]">
          PREPARING YOUR SPACE
        </p>
        <span className="sr-only">Loading the store</span>
      </div>
    </div>
  );
}
