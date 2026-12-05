"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, CircleAlert } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { apiRequest } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

type ResourceState =
  | { key: string; status: "loading" }
  | { key: string; status: "error"; message: string }
  | { key: string; status: "ready"; data: unknown };

function extractRows(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  for (const key of [
    "items",
    "orders",
    "products",
    "categories",
    "customers",
    "data",
    "order",
  ]) {
    const value = (data as Record<string, unknown>)[key];
    if (Array.isArray(value)) return value;
    if (key === "order" && value && typeof value === "object") return [value];
  }
  return [];
}

function fieldText(value: unknown) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  return JSON.stringify(value) ?? String(value);
}

export function DataResource({
  endpoint,
  emptyTitle,
  emptyDescription,
}: {
  endpoint: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);
  const [resource, setResource] = useState<ResourceState>({
    key: "",
    status: "loading",
  });
  const requestKey = `${endpoint}:${userId ?? ""}`;
  const currentResource = useMemo<ResourceState>(
    () =>
      resource.key === requestKey
        ? resource
        : { key: requestKey, status: "loading" },
    [requestKey, resource],
  );

  useEffect(() => {
    const token = accessTokenRef.current;
    if (!token || !userId) return;
    let active = true;
    apiRequest<unknown>(endpoint, {}, token)
      .then((data) => {
        if (active) setResource({ key: requestKey, status: "ready", data });
      })
      .catch((error: unknown) => {
        if (active) {
          setResource({
            key: requestKey,
            status: "error",
            message:
              error instanceof Error ? error.message : "Could not load this page.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [endpoint, requestKey, userId]);

  const rows = useMemo(
    () =>
      currentResource.status === "ready"
        ? extractRows(currentResource.data)
        : [],
    [currentResource],
  );

  if (currentResource.status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading content"
        className="divide-y divide-[#e2e1d9] border-y border-[#e2e1d9]"
      >
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-2/5 bg-[#e6e9df]" />
              <div className="flex gap-3">
                <Skeleton className="h-3 w-20 bg-[#e6e9df]" />
                <Skeleton className="h-3 w-28 bg-[#e6e9df]" />
                <Skeleton className="hidden h-3 w-16 bg-[#e6e9df] sm:block" />
              </div>
            </div>
            <Skeleton className="h-3 w-16 bg-[#e6e9df]" />
          </div>
        ))}
      </div>
    );
  }

  if (currentResource.status === "error") {
    return (
      <div className="rounded-sm border border-[#e9d4cf] bg-[#fbf2ef] p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load this section
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {currentResource.message}
        </p>
        <p className="mt-3 text-[10px] text-[#9b625a]">
          Expected endpoint: <code>{endpoint}</code>
        </p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-[#d6d7ce] px-5 py-14 text-center">
        <h2 className="font-display text-2xl text-[#344238]">{emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777a71]">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#e2e1d9] border-y border-[#e2e1d9]">
      {rows.map((row, index) => {
        const values: [string, unknown][] =
          row && typeof row === "object"
            ? (Object.entries(row as Record<string, unknown>) as [
                string,
                unknown,
              ][])
            : [["value", row]];
        const titleEntry = values.find(([key]) =>
          ["name", "productName", "email", "id"].includes(key),
        );
        const title = titleEntry ? fieldText(titleEntry[1]) : `Item ${index + 1}`;
        const details = values
          .filter(([key]) => key !== titleEntry?.[0])
          .slice(0, 3);
        const orderId =
          row &&
          typeof row === "object" &&
          "id" in row &&
          typeof row.id === "string"
            ? row.id
            : null;

        return (
          <div
            key={titleEntry ? `${titleEntry[0]}-${title}` : index}
            className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#39463c]">{title}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {details.map(([key, value]) => (
                  <span key={key} className="text-[10px] text-[#85887f]">
                    {key}: {fieldText(value)}
                  </span>
                ))}
              </div>
            </div>
            {orderId && endpoint === "/orders" && (
                <Link
                  href={`/orders/${encodeURIComponent(orderId)}`}
                  className="inline-flex items-center gap-1 text-[11px] text-[#566b59] hover:text-[#2f493e]"
                >
                  View order <ArrowUpRight size={13} />
                </Link>
              )}
          </div>
        );
      })}
    </div>
  );
}
